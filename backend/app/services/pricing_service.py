from app.core.constants import AISLE_COLS, PRICE_MAP, WINDOW_COLS


def col_to_type(col: str) -> str:
    if col in WINDOW_COLS:
        return "window"
    if col in AISLE_COLS:
        return "aisle"
    return "middle"


def col_to_price(col: str) -> int:
    return PRICE_MAP[col_to_type(col)]


def calculate_total(seat_ids: list[str]) -> int:
    return sum(col_to_price(sid[-1]) for sid in seat_ids)
