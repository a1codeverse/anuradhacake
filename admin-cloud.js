(() => {
  const API = "https://anuradhacake.agrawalanuj1a.workers.dev";
  const TOKEN_KEY = "anuradha-owner-session-v1";
  const STATUSES = ["New", "Confirmed", "Preparing", "Ready for pickup", "Delivered", "Cancelled"];
  const $ = selector => document.querySelector(selector);
  const loginPanel = $("#cloudOwnerLoginPanel");
  const dashboard = $("#cloudOrdersDashboard");
  const loginForm = $("#cloudOwnerLoginForm");
  if (!loginPanel || !dashboard || !loginForm) return;

  let orders = [];
  const loginMessage = $("#cloudOwnerLoginMessage");
  const orderList = $("#cloudOrderList");

  function node(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined && text !== null) element.textContent = String(text);
    return element;
  }
  function message(text, error = true) {
    loginMessage.textContent = text;
    loginMessage.classList.toggle("is-error", error);
  }
  function token() {
    try { return sessionStorage.getItem(TOKEN_KEY) || ""; } catch { return ""; }
  }
  function setToken(value) {
    try { sessionStorage.setItem(TOKEN_KEY, value); }
    catch { throw new Error("Browser session storage is blocked. Allow site storage and try again."); }
  }
  function clearToken() {
    try { sessionStorage.removeItem(TOKEN_KEY); } catch {}
  }
  function signedIn(value) {
    loginPanel.hidden = value;
    dashboard.hidden = !value;
    const label = $("#cloudOrdersConnection");
    label.textContent = value ? "PRIVATE SESSION ACTIVE" : "OWNER LOGIN REQUIRED";
    label.classList.toggle("is-connected", value);
    window.dispatchEvent(new CustomEvent("owner:auth-changed",{detail:{signedIn:value}}));
  }
  async function api(path, options = {}) {
    const headers = new Headers(options.headers || {});
    headers.set("Content-Type", "application/json");
    if (token()) headers.set("Authorization", "Bearer " + token());
    const response = await fetch(API + path, { ...options, headers });
    let data = {};
    try { data = await response.json(); } catch {}
    if (response.status === 401) {
      clearToken();
      signedIn(false);
    }
    if (!response.ok || !data.ok) throw new Error(data.error || "Request failed (" + response.status + ").");
    return data;
  }
  function getDesign(order) {
    if (order.design && typeof order.design === "object") return order.design;
    try { return JSON.parse(order.design_json || "{}"); } catch { return {}; }
  }
  function addDetail(parent, title, value) {
    if (value === undefined || value === null || value === "") return;
    const row = node("div", "cloud-order-detail");
    row.append(node("span", "cloud-order-detail-label", title));
    row.append(node("strong", "cloud-order-detail-value", Array.isArray(value) ? value.join(", ") : value));
    parent.append(row);
  }
  function dateText(value) {
    if (!value) return "Not specified";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString("en-IN", {
      day:"2-digit", month:"short", year:"numeric", hour:"2-digit", minute:"2-digit"
    });
  }
  function whatsappLink(phone) {
    let digits = String(phone || "").replace(/\D/g, "");
    if (digits.length === 10) digits = "91" + digits;
    if (digits.length < 7) return null;
    const link = node("a", "cloud-order-whatsapp", "WhatsApp ↗");
    link.href = "https://wa.me/" + digits;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    return link;
  }
  function showToast(text) {
    const toast = $("#adminToast");
    if (!toast) return;
    toast.textContent = text;
    toast.classList.add("show");
    window.setTimeout(() => toast.classList.remove("show"), 3200);
  }
  function renderStats() {
    const target = $("#cloudOrderStats");
    target.replaceChildren();
    [
      ["Total enquiries", orders.length],
      ["New", orders.filter(order => (order.order_status || "New") === "New").length],
      ["In progress", orders.filter(order => ["Confirmed","Preparing","Ready for pickup"].includes(order.order_status)).length]
    ].forEach(([label, value]) => {
      const card = node("div", "cloud-order-stat");
      card.append(node("span", "", label), node("strong", "", value));
      target.append(card);
    });
  }
  function renderOrders() {
    const search = ($("#cloudOrderSearch").value || "").trim().toLowerCase();
    const selected = $("#cloudOrderStatusFilter").value;
    const filtered = orders.filter(order => {
      const searchable = [order.id, order.customer_name, order.phone, order.email, order.notes].join(" ").toLowerCase();
      return (selected === "All" || (order.order_status || "New") === selected) && (!search || searchable.includes(search));
    });
    orderList.replaceChildren();
    if (!filtered.length) {
      orderList.append(node("div", "cloud-orders-empty", orders.length ? "No enquiries match this filter." : "No customer enquiries found yet."));
      return;
    }
    filtered.forEach(order => {
      const design = getDesign(order);
      const general = design.type === "general_enquiry";
      const card = node("article", "cloud-order-card");
      const header = node("div", "cloud-order-card-header");
      const title = node("div", "cloud-order-title-group");
      title.append(node("p", "cloud-order-kicker", "ENQUIRY #" + order.id + (general ? " · GENERAL / BULK" : " · CUSTOM CAKE")));
      title.append(node("h3", "", order.customer_name || "Customer"));
      const statusLabel = node("label", "cloud-order-status-control");
      statusLabel.append(node("span", "", "ORDER STATUS"));
      const status = document.createElement("select");
      STATUSES.forEach(value => {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = value;
        status.append(option);
      });
      status.value = STATUSES.includes(order.order_status) ? order.order_status : "New";
      statusLabel.append(status);
      header.append(title, statusLabel);
      card.append(header);

      const contact = node("div", "cloud-order-contact");
      contact.append(node("span", "", order.phone || "No phone number"));
      if (order.email) contact.append(node("span", "", order.email));
      const wa = whatsappLink(order.phone);
      if (wa) contact.append(wa);
      card.append(contact);

      const details = document.createElement("details");
      details.append(node("summary", "", "View full enquiry details"));
      const grid = node("div", "cloud-order-details");
      if (general) {
        addDetail(grid, "Enquiry type", design.enquiryType);
        addDetail(grid, "Interested in", design.productInterest);
        addDetail(grid, "Approx. quantity", design.bulkQuantity);
        addDetail(grid, "Event / occasion", design.eventName);
        addDetail(grid, "Preferred branch", design.preferredBranch);
        addDetail(grid, "Contact time", design.contactTime);
        addDetail(grid, "Message", design.message || order.notes);
      } else {
        addDetail(grid, "Flavour", design.flavour);
        addDetail(grid, "Weight", design.weight);
        addDetail(grid, "Shape", design.shape);
        addDetail(grid, "Finish", design.finish);
        addDetail(grid, "Occasion", design.occasion);
        addDetail(grid, "Topping", design.topping);
        addDetail(grid, "Cake colour", design.colourLabel || design.colour);
        addDetail(grid, "Accent colour", design.accentColour);
        addDetail(grid, "Tier style", design.tiers);
        addDetail(grid, "Top border", design.topBorder);
        addDetail(grid, "Side border", design.sideBorder);
        addDetail(grid, "Side finish", design.sideFinish);
        addDetail(grid, "Decorations", design.decorations);
        addDetail(grid, "Cake message", design.message);
        addDetail(grid, "Branch", design.branch);
        addDetail(grid, "Required date", design.date || order.delivery_date);
        addDetail(grid, "Delivery time", design.time);
        addDetail(grid, "Additional notes", design.notes || order.notes);
        addDetail(grid, "Reference photo filename", design.referenceName || design.referenceImage);
      }
      details.append(grid);
      card.append(details);

      const footer = node("div", "cloud-order-card-footer", "Received " + dateText(order.created_at));
      status.addEventListener("change", async () => {
        const oldStatus = order.order_status || "New";
        status.disabled = true;
        try {
          const result = await api("/api/admin/orders/" + order.id + "/status", {
            method:"PATCH", body:JSON.stringify({status:status.value})
          });
          order.order_status = result.order_status;
          renderStats();
          showToast("Enquiry #" + order.id + " updated to " + result.order_status + ".");
        } catch (error) {
          status.value = oldStatus;
          showToast(error.message);
        } finally { status.disabled = false; }
      });
      card.append(footer);
      orderList.append(card);
    });
  }
  async function loadOrders() {
    const refresh = $("#cloudOrdersRefresh");
    refresh.disabled = true;
    $("#cloudOrdersUpdated").textContent = "Loading from Cloudflare D1…";
    try {
      const result = await api("/api/admin/orders?limit=100");
      orders = Array.isArray(result.orders) ? result.orders : [];
      renderStats();
      renderOrders();
      $("#cloudOrdersTitle").textContent = orders.length + (orders.length === 1 ? " customer enquiry" : " customer enquiries");
      $("#cloudOrdersUpdated").textContent = "Last refreshed " + new Date().toLocaleTimeString("en-IN", {hour:"2-digit",minute:"2-digit"});
      signedIn(true);
    } catch (error) {
      $("#cloudOrdersUpdated").textContent = error.message;
      if (!token()) {
        signedIn(false);
        message(error.message);
      } else showToast(error.message);
    } finally { refresh.disabled = false; }
  }

  loginForm.addEventListener("submit", async event => {
    event.preventDefault();
    const password = $("#cloudOwnerPassword").value;
    const button = $("#cloudOwnerLoginButton");
    button.disabled = true;
    button.textContent = "Signing in…";
    message("Verifying owner access…", false);
    try {
      const response = await fetch(API + "/api/admin/login", {
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({password})
      });
      let result = {};
      try { result = await response.json(); } catch {}
      if (!response.ok || !result.ok || !result.token) throw new Error(result.error || "Could not sign in.");
      setToken(result.token);
      $("#cloudOwnerPassword").value = "";
      signedIn(true);
      await loadOrders();
    } catch (error) {
      message(error.message || "Sign in failed.");
    } finally {
      button.disabled = false;
      button.textContent = "Sign in to orders ↗";
    }
  });
  $("#cloudOrdersRefresh").addEventListener("click", loadOrders);
  $("#cloudOwnerLogout").addEventListener("click", () => {
    clearToken(); orders = []; signedIn(false); message("You have signed out.", false);
  });
  $("#cloudOrderSearch").addEventListener("input", renderOrders);
  $("#cloudOrderStatusFilter").addEventListener("change", renderOrders);

  if (token()) { signedIn(true); loadOrders(); }
  else signedIn(false);
})();
