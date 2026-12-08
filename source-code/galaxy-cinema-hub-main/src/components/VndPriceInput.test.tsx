import { useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { VndPriceInput } from "./VndPriceInput";

afterEach(cleanup);
function PriceForm({ initial = 0 }: { initial?: number }) {
  const [price, setPrice] = useState(initial);
  return <><VndPriceInput id="price" value={price} onValueChange={setPrice} /><output data-testid="raw-price">{price}</output></>;
}

describe("VND price entry", () => {
  it("starts empty and formats typed digits while retaining a numeric payload", () => {
    render(<PriceForm />);
    const input = screen.getByRole("textbox");
    expect(input).toHaveValue("");
    fireEvent.change(input, { target: { value: "75000" } });
    expect(input).toHaveValue("75.000");
    expect(screen.getByTestId("raw-price")).toHaveTextContent("75000");
  });
  it("accepts a pasted formatted amount and lets users clear and replace it", () => {
    render(<PriceForm initial={80000} />);
    const input = screen.getByRole("textbox");
    expect(input).toHaveValue("80.000");
    fireEvent.change(input, { target: { value: "120.000 VNĐ" } });
    expect(input).toHaveValue("120.000");
    fireEvent.change(input, { target: { value: "" } });
    expect(input).toHaveValue("");
    expect(screen.getByTestId("raw-price")).toHaveTextContent("0");
    fireEvent.change(input, { target: { value: "40000" } });
    expect(input).toHaveValue("40.000");
  });
  it("rejects amounts beyond the database price range", () => {
    render(<PriceForm initial={75000} />);
    fireEvent.change(screen.getByRole("textbox"), { target: { value: "100000000" } });
    expect(screen.getByRole("textbox")).toHaveValue("75.000");
    expect(screen.getByTestId("raw-price")).toHaveTextContent("75000");
  });
});
