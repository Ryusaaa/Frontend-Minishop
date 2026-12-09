import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Drawer } from "@/components/ui/Drawer";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { Skeleton } from "@/components/ui/Skeleton";
import { Toast } from "@/components/ui/Toast";
import { ToastProvider } from "@/components/ui/ToastContext";
import { useToast } from "@/hooks/useToast";

function ToastHarness() {
  const { showToast } = useToast();

  return (
    <div>
      <button
        type="button"
        onClick={() => showToast({ tone: "success", title: "Berhasil", message: "Data tersimpan" })}
      >
        Show Success
      </button>
      <button
        type="button"
        onClick={() => showToast({ tone: "error", title: "Gagal", message: "Terjadi error" })}
      >
        Show Error
      </button>
      <button
        type="button"
        onClick={() => showToast({ tone: "warning", title: "Peringatan", message: "Cek stok" })}
      >
        Show Warning
      </button>
      <button type="button" onClick={() => showToast("Info cepat")}>
        Show Info
      </button>
    </div>
  );
}

describe("UI primitives", () => {
  it("renders Button, Chip, Badge, Skeleton, EmptyState, and Toast", async () => {
    const user = userEvent.setup();
    const onDismiss = vi.fn();
    const onChipClick = vi.fn();

    render(
      <div>
        <Button variant="secondary" size="sm">
          Simpan
        </Button>
        <Chip active onClick={onChipClick}>
          Elektronik
        </Chip>
        <Chip>Semua</Chip>
        <Badge tone="warning">Sisa 2</Badge>
        <Skeleton className="h-4 w-20" />
        <EmptyState title="Kosong" description="Belum ada data." action={<Button>Muat</Button>} />
        <Toast message="Ditambahkan ke keranjang" onDismiss={onDismiss} />
        <Toast message={null} onDismiss={onDismiss} />
      </div>,
    );

    expect(screen.getByRole("button", { name: "Simpan" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Elektronik" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await user.click(screen.getByRole("button", { name: "Elektronik" }));
    expect(onChipClick).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Sisa 2")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Kosong" })).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Tutup notifikasi" }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("renders Input with label and accessible error message", () => {
    render(<Input id="email" label="Email" error="Format email tidak valid" />);

    const input = screen.getByLabelText("Email");
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByRole("alert")).toHaveTextContent("Format email tidak valid");
  });

  it("enforces min and max bounds on QuantityStepper", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();

    const { rerender } = render(<QuantityStepper value={1} min={1} max={3} onChange={onChange} />);

    const decBtn = screen.getByRole("button", { name: "Kurangi jumlah" });
    const incBtn = screen.getByRole("button", { name: "Tambah jumlah" });
    expect(decBtn).toBeDisabled();
    expect(incBtn).toBeEnabled();

    await user.click(incBtn);
    expect(onChange).toHaveBeenCalledWith(2);

    rerender(<QuantityStepper value={3} min={1} max={3} onChange={onChange} />);
    expect(screen.getByRole("button", { name: "Tambah jumlah" })).toBeDisabled();
    await user.click(screen.getByRole("button", { name: "Kurangi jumlah" }));
    expect(onChange).toHaveBeenCalledWith(2);
  });

  it("opens and closes Modal and Drawer via button and Escape", async () => {
    const user = userEvent.setup();
    const onCloseModal = vi.fn();
    const onCloseDrawer = vi.fn();

    const { rerender } = render(
      <div>
        <Modal open={false} onClose={onCloseModal} title="Dialog Produk">
          <p>Isi modal</p>
        </Modal>
        <Drawer open={false} onClose={onCloseDrawer} title="Keranjang">
          <p>Isi drawer</p>
        </Drawer>
      </div>,
    );

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    rerender(
      <div>
        <Modal open onClose={onCloseModal} title="Dialog Produk">
          <p>Isi modal</p>
        </Modal>
        <Drawer open onClose={onCloseDrawer} title="Keranjang" footer={<Button>Checkout</Button>}>
          <p>Isi drawer</p>
        </Drawer>
      </div>,
    );

    const dialogs = screen.getAllByRole("dialog");
    expect(dialogs).toHaveLength(2);
    expect(dialogs[0]?.parentElement).toBe(document.body);
    expect(dialogs[0]).toHaveClass("fixed", "inset-0", "flex", "items-center", "justify-center");
    await user.keyboard("{Escape}");
    expect(onCloseModal).toHaveBeenCalledTimes(1);
    expect(onCloseDrawer).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("button", { name: "Tutup dialog" }));
    expect(onCloseModal).toHaveBeenCalledTimes(2);
    await user.click(screen.getByRole("button", { name: "Tutup panel" }));
    expect(onCloseDrawer).toHaveBeenCalledTimes(2);
  });

  it("manages stacked ToastProvider notifications across tones and caps at 3 items", async () => {
    const user = userEvent.setup();

    render(
      <ToastProvider>
        <ToastHarness />
      </ToastProvider>,
    );

    await user.click(screen.getByRole("button", { name: "Show Success" }));
    await user.click(screen.getByRole("button", { name: "Show Error" }));
    await user.click(screen.getByRole("button", { name: "Show Warning" }));
    expect(screen.getAllByRole("status")).toHaveLength(3);
    expect(screen.getByLabelText("Notifikasi aktivitas")).toHaveClass(
      "fixed",
      "top-4",
      "left-1/2",
      "-translate-x-1/2",
    );
    expect(screen.getByText("Data tersimpan")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Show Info" }));
    expect(screen.getAllByRole("status")).toHaveLength(3);
    expect(screen.queryByText("Data tersimpan")).not.toBeInTheDocument();
    expect(screen.getByText("Info cepat")).toBeInTheDocument();

    const closeButtons = screen.getAllByRole("button", { name: "Tutup notifikasi" });
    await user.click(closeButtons[0] as HTMLElement);
    expect(screen.getAllByRole("status")).toHaveLength(2);
  });
});
