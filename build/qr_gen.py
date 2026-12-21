# -*- coding: utf-8 -*-
"""
Pure-Python ISO/IEC 18004 QR Code Generator (Byte mode, ECC Level M, Versions 1..6).
Zero external dependencies beyond Pillow (PIL). Generates crisp 360x360 PNG QR codes
for all routes in build/links_config.json.
"""
import json
import os
import sys
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LINKS_JSON = os.path.join(ROOT, 'build', 'links_config.json')
QR_DIR = os.path.join(ROOT, 'assets', 'qr')

# Version table for ECC Level M:
# ver: (total_data_cw, ec_cw_per_block, num_blocks_g1, data_cw_g1, num_blocks_g2, data_cw_g2, alignment_centers)
ECC_M = {
    1: (16, 10, 1, 16, 0, 0, []),
    2: (28, 16, 1, 28, 0, 0, [6, 18]),
    3: (44, 26, 1, 44, 0, 0, [6, 22]),
    4: (64, 18, 2, 32, 0, 0, [6, 26]),
    5: (86, 24, 2, 43, 0, 0, [6, 30]),
    6: (108, 16, 4, 27, 0, 0, [6, 34]),
    7: (124, 18, 4, 31, 0, 0, [6, 22, 38]),
}

# GF(256) with primitive polynomial 0x11d (285)
GF_EXP = [0] * 512
GF_LOG = [0] * 256
_x = 1
for _i in range(255):
    GF_EXP[_i] = _x
    GF_LOG[_x] = _i
    _x <<= 1
    if _x & 0x100:
        _x ^= 0x11D
for _i in range(255, 512):
    GF_EXP[_i] = GF_EXP[_i - 255]


def gf_mul(a, b):
    if a == 0 or b == 0:
        return 0
    return GF_EXP[GF_LOG[a] + GF_LOG[b]]


def rs_generator_poly(deg):
    g = [1]
    for i in range(deg):
        nxt = [0] * (len(g) + 1)
        factor = GF_EXP[i]
        for j, coef in enumerate(g):
            nxt[j] ^= coef
            nxt[j + 1] ^= gf_mul(coef, factor)
        g = nxt
    return g


def rs_encode(data_cw, ec_len):
    gen = rs_generator_poly(ec_len)
    rem = list(data_cw) + [0] * ec_len
    for i in range(len(data_cw)):
        coef = rem[i]
        if coef != 0:
            for j in range(1, len(gen)):
                rem[i + j] ^= gf_mul(gen[j], coef)
    return rem[len(data_cw):]


def choose_version(byte_len):
    for ver in range(1, 8):
        cap = ECC_M[ver][0]
        # Byte mode header: 4 bits mode + 8 bits count (for ver 1..9) + 8*byte_len + up to 4 terminator bits
        needed_cw = (4 + 8 + byte_len * 8 + 7) // 8
        if needed_cw <= cap:
            return ver
    raise ValueError(f'Payload too long for QR V1..V7 ECC-M ({byte_len} bytes)')


def build_codewords(payload_bytes, ver):
    total_data_cw, ec_cw_len, nb1, dc1, nb2, dc2, _ = ECC_M[ver]
    bits = []

    def push(val, nbits):
        for i in range(nbits - 1, -1, -1):
            bits.append((val >> i) & 1)

    push(0b0100, 4)  # Byte mode
    push(len(payload_bytes), 8)  # Character count (8 bits for V1..V9)
    for b in payload_bytes:
        push(b, 8)
    # Terminator up to 4 bits
    term = min(4, total_data_cw * 8 - len(bits))
    push(0, term)
    # Pad to byte boundary
    while len(bits) % 8 != 0:
        bits.append(0)
    data = []
    for i in range(0, len(bits), 8):
        val = 0
        for b in bits[i:i + 8]:
            val = (val << 1) | b
        data.append(val)
    pad_seq = (0xEC, 0x11)
    pi = 0
    while len(data) < total_data_cw:
        data.append(pad_seq[pi % 2])
        pi += 1

    # Split into RS blocks & interleave
    data_blocks = []
    ec_blocks = []
    pos = 0
    for _ in range(nb1):
        blk = data[pos:pos + dc1]
        pos += dc1
        data_blocks.append(blk)
        ec_blocks.append(rs_encode(blk, ec_cw_len))
    for _ in range(nb2):
        blk = data[pos:pos + dc2]
        pos += dc2
        data_blocks.append(blk)
        ec_blocks.append(rs_encode(blk, ec_cw_len))

    final = []
    max_d = max(len(b) for b in data_blocks)
    for i in range(max_d):
        for b in data_blocks:
            if i < len(b):
                final.append(b[i])
    for i in range(ec_cw_len):
        for b in ec_blocks:
            final.append(b[i])
    return final


def format_bits(ec_level_bits, mask_id):
    # Level M = 0b00
    data = (ec_level_bits << 3) | mask_id
    rem = data << 10
    poly = 0b10100110111
    for i in range(14, 9, -1):
        if (rem >> i) & 1:
            rem ^= poly << (i - 10)
    return ((data << 10) | rem) ^ 0b101010000010010


def version_bits(ver):
    # Only used for ver >= 7
    rem = ver << 12
    poly = 0b1111100100101
    for i in range(17, 11, -1):
        if (rem >> i) & 1:
            rem ^= poly << (i - 12)
    return (ver << 12) | rem


def mask_fn(mask_id, r, c):
    if mask_id == 0:
        return (r + c) % 2 == 0
    if mask_id == 1:
        return r % 2 == 0
    if mask_id == 2:
        return c % 3 == 0
    if mask_id == 3:
        return (r + c) % 3 == 0
    if mask_id == 4:
        return ((r // 2) + (c // 3)) % 2 == 0
    if mask_id == 5:
        return ((r * c) % 2) + ((r * c) % 3) == 0
    if mask_id == 6:
        return (((r * c) % 2) + ((r * c) % 3)) % 2 == 0
    return (((r + c) % 2) + ((r * c) % 3)) % 2 == 0


def build_base_matrix(ver):
    size = 17 + 4 * ver
    grid = [[None] * size for _ in range(size)]
    reserved = [[False] * size for _ in range(size)]

    def set_mod(r, c, val, res=True):
        if 0 <= r < size and 0 <= c < size:
            grid[r][c] = 1 if val else 0
            if res:
                reserved[r][c] = True

    def place_finder(top, left):
        for dr in range(-1, 8):
            for dc in range(-1, 8):
                r, c = top + dr, left + dc
                if 0 <= r < size and 0 <= c < size:
                    in_outer = 0 <= dr <= 6 and 0 <= dc <= 6
                    if not in_outer:
                        set_mod(r, c, 0)
                    else:
                        on_ring = dr in (0, 6) or dc in (0, 6)
                        in_core = 2 <= dr <= 4 and 2 <= dc <= 4
                        set_mod(r, c, 1 if (on_ring or in_core) else 0)

    place_finder(0, 0)
    place_finder(0, size - 7)
    place_finder(size - 7, 0)

    # Alignment patterns
    centers = ECC_M[ver][6]
    for r0 in centers:
        for c0 in centers:
            if (r0 == 6 and c0 == 6) or (r0 == 6 and c0 == size - 7) or (r0 == size - 7 and c0 == 6):
                continue
            for dr in range(-2, 3):
                for dc in range(-2, 3):
                    d = max(abs(dr), abs(dc))
                    set_mod(r0 + dr, c0 + dc, 1 if d in (0, 2) else 0)

    # Timing patterns
    for i in range(8, size - 8):
        val = 1 if i % 2 == 0 else 0
        if not reserved[6][i]:
            set_mod(6, i, val)
        if not reserved[i][6]:
            set_mod(i, 6, val)

    # Dark module
    set_mod(4 * ver + 9, 8, 1)

    # Reserve format info cells
    for i in range(9):
        if i != 6:
            reserved[8][i] = True
            reserved[i][8] = True
    for i in range(8):
        reserved[8][size - 1 - i] = True
        reserved[size - 1 - i][8] = True

    # Version info for V7+
    if ver >= 7:
        vbits = version_bits(ver)
        for i in range(18):
            bit = (vbits >> i) & 1
            a = size - 11 + (i % 3)
            b = i // 3
            set_mod(a, b, bit)
            set_mod(b, a, bit)

    return grid, reserved, size


def place_data_and_mask(ver, codewords, mask_id):
    grid, reserved, size = build_base_matrix(ver)
    bitstream = []
    for cw in codewords:
        for i in range(7, -1, -1):
            bitstream.append((cw >> i) & 1)

    bi = 0
    col = size - 1
    up = True
    while col > 0:
        if col == 6:
            col -= 1
        rows = range(size - 1, -1, -1) if up else range(size)
        for r in rows:
            for c in (col, col - 1):
                if not reserved[r][c]:
                    bit = bitstream[bi] if bi < len(bitstream) else 0
                    bi += 1
                    if mask_fn(mask_id, r, c):
                        bit ^= 1
                    grid[r][c] = bit
        col -= 2
        up = not up

    # Write format info (ECC M = 0b00), MSB (i=0 -> bit 14) to LSB (i=14 -> bit 0)
    fmt = format_bits(0b00, mask_id)
    for i in range(15):
        bit = (fmt >> (14 - i)) & 1
        # Copy 1 (top-left around finder)
        if i < 6:
            grid[8][i] = bit
        elif i < 8:
            grid[8][i + 1] = bit
        elif i == 8:
            grid[7][8] = bit
        else:
            grid[14 - i][8] = bit
        # Copy 2 (bottom-left 7 bits, top-right 8 bits; dark module sits at (size-8, 8))
        if i < 7:
            grid[size - 1 - i][8] = bit
        else:
            grid[8][size - 15 + i] = bit
    return grid, size


def penalty_score(grid, size):
    score = 0
    # Rule 1: 5+ consecutive same color in rows/cols
    for r in range(size):
        run = 1
        for c in range(1, size):
            if grid[r][c] == grid[r][c - 1]:
                run += 1
            else:
                if run >= 5:
                    score += run - 2
                run = 1
        if run >= 5:
            score += run - 2
    for c in range(size):
        run = 1
        for r in range(1, size):
            if grid[r][c] == grid[r - 1][c]:
                run += 1
            else:
                if run >= 5:
                    score += run - 2
                run = 1
        if run >= 5:
            score += run - 2
    # Rule 2: 2x2 blocks
    for r in range(size - 1):
        for c in range(size - 1):
            v = grid[r][c]
            if v == grid[r][c + 1] == grid[r + 1][c] == grid[r + 1][c + 1]:
                score += 3
    # Rule 4: dark ratio balance
    dark = sum(sum(row) for row in grid)
    pct = (dark * 100) / (size * size)
    score += int(abs(pct - 50) // 5) * 10
    return score


def make_qr_image(text, out_size=360, border=4):
    payload = text.encode('utf-8')
    ver = choose_version(len(payload))
    codewords = build_codewords(payload, ver)

    best_grid = None
    best_size = 0
    best_score = 10**9
    for mid in range(8):
        g, sz = place_data_and_mask(ver, codewords, mid)
        sc = penalty_score(g, sz)
        if sc < best_score:
            best_score = sc
            best_grid = g
            best_size = sz

    total_mods = best_size + 2 * border
    scale = max(4, out_size // total_mods)
    canvas_px = total_mods * scale
    img = Image.new('RGB', (canvas_px, canvas_px), (255, 255, 255))
    draw = ImageDraw.Draw(img)
    for r in range(best_size):
        for c in range(best_size):
            if best_grid[r][c]:
                x0 = (c + border) * scale
                y0 = (r + border) * scale
                draw.rectangle([x0, y0, x0 + scale - 1, y0 + scale - 1], fill=(0, 0, 0))
    return img.resize((out_size, out_size), Image.Resampling.NEAREST)


def resolve_route_payload(cfg, route):
    base = (cfg.get('baseUrl') or '').strip().rstrip('/')
    if base:
        return f"{base}/{route['hash']}"
    prefix = cfg.get('offlineCodePrefix', 'BOOKLET:AMN-ALHASEB')
    return f"{prefix}{route['hash']}"


def main():
    os.makedirs(QR_DIR, exist_ok=True)
    with open(LINKS_JSON, 'r', encoding='utf-8') as f:
        cfg = json.load(f)
    for route in cfg['routes']:
        payload = resolve_route_payload(cfg, route)
        img = make_qr_image(payload, out_size=360, border=4)
        out_path = os.path.join(QR_DIR, route['qrFile'])
        img.save(out_path)
        print(f"QR saved: {route['qrFile']} -> {payload}")


if __name__ == '__main__':
    main()
