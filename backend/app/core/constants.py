FLIGHT_ID = "SW001"
ROWS = list(range(1, 11))
COLS = ["A", "B", "C", "D", "E", "F"]

WINDOW_COLS = {"A", "F"}
AISLE_COLS = {"C", "D"}
MIDDLE_COLS = {"B", "E"}

PRICE_MAP: dict[str, int] = {"window": 200, "aisle": 100, "middle": 150}

MAX_SEATS_PER_RESERVATION = 9
