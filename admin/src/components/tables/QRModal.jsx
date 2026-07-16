import Modal from "../common/Modal";

export default function QRModal({ open, onClose, table }) {
  if (!table) return null;

  const handleDownload = () => {
    const a = document.createElement("a");
    a.href = table.qrCodeDataUrl;
    a.download = `table-${table.tableNumber}-qrcode.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  const handlePrint = () => {
    const win = window.open("", "_blank", "width=420,height=560");
    if (!win) return;
    win.document.write(`
      <html>
        <head>
          <title>Table ${table.tableNumber} QR Code</title>
          <style>
            body { font-family: system-ui, sans-serif; text-align: center; padding: 40px; }
            h1 { font-size: 20px; margin-bottom: 4px; }
            p { color: #555; margin-top: 0; }
            img { width: 280px; height: 280px; margin-top: 20px; }
          </style>
        </head>
        <body>
          <h1>Table ${table.tableNumber}</h1>
          <p>Scan to order</p>
          <img src="${table.qrCodeDataUrl}" />
          <script>
            window.onload = () => { window.print(); }
          </script>
        </body>
      </html>
    `);
    win.document.close();
  };

  return (
    <Modal open={open} onClose={onClose} title={`Table ${table.tableNumber} QR Code`} maxWidth="max-w-sm">
      <div className="flex flex-col items-center gap-5">
        <div className="rounded-2xl bg-white p-4">
          <img src={table.qrCodeDataUrl} alt={`QR code for table ${table.tableNumber}`} className="h-56 w-56" />
        </div>
        <p className="text-white/50 text-xs text-center">
          Capacity: {table.capacity} · Status:{" "}
          <span className="capitalize">{table.status}</span>
        </p>
        <div className="flex gap-3 w-full">
          <button className="luxe-btn-ghost flex-1" onClick={handlePrint} type="button">
            Print
          </button>
          <button className="luxe-btn-gold flex-1" onClick={handleDownload} type="button">
            Download PNG
          </button>
        </div>
      </div>
    </Modal>
  );
}
