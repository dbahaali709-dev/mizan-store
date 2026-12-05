let sendingOrder = false;

async function saveAndSendEmail() {
  persistState();
  const out = document.getElementById("summaryBox");
  const show = text => { out.style.display = "block"; out.textContent = text; };
  if (!appState.name || !appState.contact) {
    show("يرجى إدخال اسم العميل ورقم الهاتف أو البريد أولاً. | Please enter customer name and phone or email first.");
    return;
  }
  if (sendingOrder) return;
  sendingOrder = true;

  const summary = buildOrderSummaryText();
  const orderId = "MZN-" + Date.now().toString().slice(-6);
  show("جارٍ إرسال الطلب... | Sending order...");

  try {
    const res = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify({
        access_key: "a26be951-f221-47ae-a43d-b1eaeee52626",
        subject: `طلب جديد ${orderId} - ${appState.name}`,
        from_name: "Mizan Baha Global Store",
        name: appState.name,
        message: `${orderId}\n${summary}`
      })
    });
    const data = await res.json();
    if (!res.ok || String(data.success) !== "true") throw new Error(data.message || res.status);

    appState.orders.unshift({ id: orderId, time: new Date().toLocaleString(), text: summary });
    persistState();
    renderHistory();
    show(`تم إرسال طلبك ✅ رقم الطلب: ${orderId} | Order sent\n${summary}`);
  } catch (e) {
    show("لم يُرسل الطلب. تأكد من الإنترنت وحاول مرة أخرى. | Order not sent. Check your internet and try again.\n(" + e.message + ")");
  } finally {
    sendingOrder = false;
  }
}
