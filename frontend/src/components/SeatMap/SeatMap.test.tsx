import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { mockSeats } from "@/test/mocks/handlers";
import { SeatMap } from "./SeatMap";

describe("SeatMap", () => {
  it("renders 60 seat buttons", () => {
    render(<SeatMap seats={mockSeats} selectedIds={[]} onToggle={vi.fn()} />);
    const buttons = screen.getAllByRole("button");
    expect(buttons).toHaveLength(60);
  });

  it("marks reserved seats as disabled", () => {
    const withReserved = mockSeats.map((s) =>
      s.id === "1A" ? { ...s, status: "reserved" as const } : s
    );
    render(<SeatMap seats={withReserved} selectedIds={[]} onToggle={vi.fn()} />);
    const seat1A = screen.getByRole("button", { name: /Seat 1A/ });
    expect(seat1A).toBeDisabled();
  });

  it("calls onToggle when clicking an available seat", async () => {
    const onToggle = vi.fn();
    render(<SeatMap seats={mockSeats} selectedIds={[]} onToggle={onToggle} />);
    const seat = screen.getByRole("button", { name: /Seat 1A/ });
    await userEvent.click(seat);
    expect(onToggle).toHaveBeenCalledWith("1A");
  });

  it("does not call onToggle for reserved seats", async () => {
    const onToggle = vi.fn();
    const withReserved = mockSeats.map((s) =>
      s.id === "2B" ? { ...s, status: "reserved" as const } : s
    );
    render(<SeatMap seats={withReserved} selectedIds={[]} onToggle={onToggle} />);
    const seat = screen.getByRole("button", { name: /Seat 2B/ });
    await userEvent.click(seat);
    expect(onToggle).not.toHaveBeenCalled();
  });

  it("shows selected seats with aria-pressed=true", () => {
    render(<SeatMap seats={mockSeats} selectedIds={["3C"]} onToggle={vi.fn()} />);
    const seat = screen.getByRole("button", { name: /Seat 3C/ });
    expect(seat).toHaveAttribute("aria-pressed", "true");
  });
});
