import React from "react";

interface ReceiptItem {
  name: string;
  sku?: string;
  quantity: number;
  price: number;
  total: number;
}

interface PrintableReceiptProps {
  receiptNumber: string;
  date: Date;
  customerName?: string;
  customerPhone?: string;
  items: ReceiptItem[];
  subtotal: number;
  discount: number;
  discountAmount: number;
  total: number;
  paymentMethod: string;
  cashierName?: string;
  shopName?: string;
  shopAddress?: string;
  shopPhone?: string;
  shopEmail?: string;
}

const PrintableReceipt = React.forwardRef<
  HTMLDivElement,
  PrintableReceiptProps
>(
  (
    {
      receiptNumber,
      date,
      customerName,
      customerPhone,
      items,
      subtotal,
      discount,
      discountAmount,
      total,
      paymentMethod,
      cashierName,
      shopName,
      shopAddress,
      shopPhone,
      shopEmail,
    },
    ref
  ) => {
    const formatCurrency = (amount: number) => {
      return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
      }).format(amount);
    };

    const formatDate = (date: Date) => {
      return new Intl.DateTimeFormat("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(date);
    };

    return (
      <>
        {/* Global Print Styles */}
        <style
          dangerouslySetInnerHTML={{
            __html: `
            @media screen {
              .print-invoice {
                  display: none !important;
              }
            }
            @media print {
              body * {
                visibility: hidden;
              }
              .print-invoice {
                display: block !important;
                visibility: visible !important;
              }
              .print-invoice * {
                visibility: visible !important;
              }
              .print-invoice {
                position: absolute;
                left: 0;
                top: 0;
                width: 100%;
                margin: 0;
                padding: 20mm;
                font-family: Arial, sans-serif;
                font-size: 12px;
                line-height: 1.6;
                color: #000 !important;
                background: #fff !important;
              }
              @page {
                size: A4;
                margin: 20mm;
              }
            }
          `,
          }}
        />

        <div ref={ref} className="print-invoice">
          <div
            style={{
              maxWidth: "210mm",
              margin: "0 auto",
              fontFamily: "Arial, sans-serif",
              color: "#000",
            }}
          >
            {/* Header */}
            <div
              style={{
                borderBottom: "3px solid #000",
                paddingBottom: "20px",
                marginBottom: "20px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "start",
                }}
              >
                <div style={{ flex: 1 }}>
                  <h1
                    style={{
                      fontSize: "28px",
                      fontWeight: "bold",
                      marginBottom: "10px",
                      color: "#000",
                      textTransform: "uppercase",
                    }}
                  >
                    {shopName || "xxxx xxxxxxxx xxxxxxx"}
                  </h1>
                  <p
                    style={{ fontSize: "11px", color: "#000", margin: "2px 0" }}
                  >
                    {shopAddress || "xxxx xxx xxxxx xxxxxxxx xxxxxxxxxx"}
                  </p>
                  <p
                    style={{ fontSize: "11px", color: "#000", margin: "2px 0" }}
                  >
                    Phone: {shopPhone || "+91 xxxxx xxxxx"}
                  </p>
                  <p
                    style={{ fontSize: "11px", color: "#000", margin: "2px 0" }}
                  >
                    Email: {shopEmail || "store@example.com"}
                  </p>
                </div>
                <div style={{ textAlign: "right" }}>
                  <h2
                    style={{
                      fontSize: "32px",
                      fontWeight: "bold",
                      color: "#000",
                      margin: 0,
                    }}
                  >
                    SALES INVOICE
                  </h2>
                </div>
              </div>
            </div>

            {/* Invoice Details Section */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginBottom: "30px",
              }}
            >
              {/* Customer Details */}
              <div style={{ flex: 1 }}>
                <h3
                  style={{
                    fontSize: "14px",
                    fontWeight: "bold",
                    marginBottom: "10px",
                    color: "#000",
                    textTransform: "uppercase",
                  }}
                >
                  Bill To:
                </h3>
                <div style={{ fontSize: "12px", color: "#000" }}>
                  <p style={{ margin: "4px 0", fontWeight: "bold" }}>
                    {customerName || "Walk-in Customer"}
                  </p>
                  {customerPhone && (
                    <p style={{ margin: "4px 0" }}>Phone: {customerPhone}</p>
                  )}
                </div>
              </div>

              {/* Invoice Details */}
              <div style={{ textAlign: "right" }}>
                <table
                  style={{
                    marginLeft: "auto",
                    fontSize: "12px",
                    color: "#000",
                    borderCollapse: "collapse",
                  }}
                >
                  <tbody>
                    <tr>
                      <td
                        style={{
                          padding: "4px 10px",
                          fontWeight: "bold",
                          textAlign: "right",
                        }}
                      >
                        Invoice No:
                      </td>
                      <td style={{ padding: "4px 10px" }}>{receiptNumber}</td>
                    </tr>
                    <tr>
                      <td
                        style={{
                          padding: "4px 10px",
                          fontWeight: "bold",
                          textAlign: "right",
                        }}
                      >
                        Date:
                      </td>
                      <td style={{ padding: "4px 10px" }}>
                        {formatDate(date)}
                      </td>
                    </tr>
                    <tr>
                      <td
                        style={{
                          padding: "4px 10px",
                          fontWeight: "bold",
                          textAlign: "right",
                        }}
                      >
                        Payment:
                      </td>
                      <td style={{ padding: "4px 10px" }}>{paymentMethod}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Items Table */}
            <div style={{ marginBottom: "30px" }}>
              <table
                style={{
                  width: "100%",
                  fontSize: "12px",
                  borderCollapse: "collapse",
                  color: "#000",
                  border: "1px solid #000",
                }}
              >
                <thead>
                  <tr style={{ backgroundColor: "#f0f0f0" }}>
                    <th
                      style={{
                        textAlign: "left",
                        padding: "10px",
                        border: "1px solid #000",
                        color: "#000",
                        fontWeight: "bold",
                      }}
                    >
                      Item
                    </th>
                    <th
                      style={{
                        textAlign: "center",
                        padding: "10px",
                        border: "1px solid #000",
                        color: "#000",
                        fontWeight: "bold",
                      }}
                    >
                      SKU
                    </th>
                    <th
                      style={{
                        textAlign: "center",
                        padding: "10px",
                        border: "1px solid #000",
                        color: "#000",
                        fontWeight: "bold",
                      }}
                    >
                      Qty
                    </th>
                    <th
                      style={{
                        textAlign: "right",
                        padding: "10px",
                        border: "1px solid #000",
                        color: "#000",
                        fontWeight: "bold",
                      }}
                    >
                      Price
                    </th>
                    <th
                      style={{
                        textAlign: "right",
                        padding: "10px",
                        border: "1px solid #000",
                        color: "#000",
                        fontWeight: "bold",
                      }}
                    >
                      Total
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item, index) => (
                    <tr key={index}>
                      <td
                        style={{
                          padding: "10px",
                          border: "1px solid #000",
                          color: "#000",
                        }}
                      >
                        {item.name}
                      </td>
                      <td
                        style={{
                          textAlign: "center",
                          padding: "10px",
                          border: "1px solid #000",
                          color: "#000",
                        }}
                      >
                        {item.sku || "-"}
                      </td>
                      <td
                        style={{
                          textAlign: "center",
                          padding: "10px",
                          border: "1px solid #000",
                          color: "#000",
                        }}
                      >
                        {item.quantity}
                      </td>
                      <td
                        style={{
                          textAlign: "right",
                          padding: "10px",
                          border: "1px solid #000",
                          color: "#000",
                        }}
                      >
                        {formatCurrency(item.price)}
                      </td>
                      <td
                        style={{
                          textAlign: "right",
                          padding: "10px",
                          border: "1px solid #000",
                          color: "#000",
                        }}
                      >
                        {formatCurrency(item.total)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Totals Section */}
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                marginBottom: "30px",
              }}
            >
              <div style={{ width: "300px" }}>
                <table
                  style={{
                    width: "100%",
                    fontSize: "12px",
                    color: "#000",
                    borderCollapse: "collapse",
                  }}
                >
                  <tbody>
                    <tr>
                      <td
                        style={{
                          padding: "8px 10px",
                          textAlign: "right",
                          fontWeight: "bold",
                        }}
                      >
                        Subtotal:
                      </td>
                      <td
                        style={{
                          padding: "8px 10px",
                          textAlign: "right",
                          borderBottom: "1px solid #ddd",
                        }}
                      >
                        {formatCurrency(subtotal)}
                      </td>
                    </tr>
                    {discount > 0 && (
                      <tr>
                        <td
                          style={{
                            padding: "8px 10px",
                            textAlign: "right",
                            fontWeight: "bold",
                          }}
                        >
                          Discount ({discount}%):
                        </td>
                        <td
                          style={{
                            padding: "8px 10px",
                            textAlign: "right",
                            borderBottom: "1px solid #ddd",
                          }}
                        >
                          -{formatCurrency(discountAmount)}
                        </td>
                      </tr>
                    )}
                    <tr>
                      <td
                        style={{
                          padding: "12px 10px",
                          textAlign: "right",
                          fontWeight: "bold",
                          fontSize: "16px",
                          borderTop: "2px solid #000",
                        }}
                      >
                        Total:
                      </td>
                      <td
                        style={{
                          padding: "12px 10px",
                          textAlign: "right",
                          fontWeight: "bold",
                          fontSize: "16px",
                          borderTop: "2px solid #000",
                        }}
                      >
                        {formatCurrency(total)}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Footer */}
            <div
              style={{
                borderTop: "2px solid #000",
                paddingTop: "20px",
                fontSize: "11px",
                color: "#000",
              }}
            >
              <div style={{ marginBottom: "10px" }}>
                <p style={{ margin: "4px 0" }}>
                  <strong>Payment Method:</strong> {paymentMethod}
                </p>
                {cashierName && (
                  <p style={{ margin: "4px 0" }}>
                    <strong>Cashier:</strong> {cashierName}
                  </p>
                )}
              </div>
              <div style={{ textAlign: "center", marginTop: "20px" }}>
                <p style={{ margin: "4px 0", fontWeight: "bold" }}>
                  Thank you for your business!
                </p>
                <p style={{ margin: "4px 0", fontSize: "10px" }}>
                  This is a computer-generated invoice and does not require a
                  signature.
                </p>
                <p style={{ margin: "8px 0", fontSize: "10px" }}>
                  For inquiries, please contact us at {shopPhone || "N/A"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }
);

PrintableReceipt.displayName = "PrintableReceipt";

export default PrintableReceipt;
