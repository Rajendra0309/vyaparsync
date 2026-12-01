const PDFDocument = require("pdfkit");
const QRCode = require("qrcode");

const generateBillPdf = async (bill) => {
    const doc = new PDFDocument({ margin: 50 });
    const chunks = [];
    doc.on("data", (chunk) => chunks.push(chunk));

    doc.fontSize(20).text("VyaparSync", { align: "center" });
    doc.fontSize(12).text(`Bill No: ${bill.billNumber}`, { align: "center" });
    doc.moveDown();

    bill.items.forEach((item) => {
        doc.text(`${item.productName} x${item.quantity} - Rs ${item.subtotal}`);
    });

    doc.moveDown();
    doc.fontSize(14).text(`Total: Rs ${bill.totalAmount}`, { align: "right" });

    const qrImage = await QRCode.toBuffer(bill.billNumber);
    doc.image(qrImage, { width: 100, align: "center" });

    doc.end();
    return new Promise((resolve) => doc.on("end", () => resolve(Buffer.concat(chunks))));
};

module.exports = { generateBillPdf };