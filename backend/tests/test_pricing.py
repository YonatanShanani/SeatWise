import pytest

from app.services.pricing_service import calculate_total, col_to_price, col_to_type


def test_window_cols():
    assert col_to_type("A") == "window"
    assert col_to_type("F") == "window"


def test_aisle_cols():
    assert col_to_type("C") == "aisle"
    assert col_to_type("D") == "aisle"


def test_middle_cols():
    assert col_to_type("B") == "middle"
    assert col_to_type("E") == "middle"


def test_window_price():
    assert col_to_price("A") == 200
    assert col_to_price("F") == 200


def test_aisle_price():
    assert col_to_price("C") == 100
    assert col_to_price("D") == 100


def test_middle_price():
    assert col_to_price("B") == 150
    assert col_to_price("E") == 150


def test_calculate_total_single():
    assert calculate_total(["1A"]) == 200


def test_calculate_total_multiple():
    assert calculate_total(["1A", "2C"]) == 300  # 200 + 100


def test_calculate_total_all_types():
    assert calculate_total(["1A", "1B", "1C"]) == 450  # 200 + 150 + 100


def test_all_seat_ids_resolve():
    cols = ["A", "B", "C", "D", "E", "F"]
    expected = [200, 150, 100, 100, 150, 200]
    for col, price in zip(cols, expected):
        assert col_to_price(col) == price, f"col {col} should be {price}"
