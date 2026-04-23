const form = document.getElementById("customer-form");
const btnSave = document.getElementById("btn-save");
const btnClear = document.getElementById("btn-clear");
const btnDelete = document.getElementById("btn-delete");
const messages = document.getElementById("form-messages");

const inputId = document.getElementById("customer-id");
const inputFirstName = document.getElementById("first-name");
const inputLastName = document.getElementById("last-name");
const inputEmail = document.getElementById("email");
const inputPhone = document.getElementById("phone");
const inputBirthDate = document.getElementById("birth-date");

function showMessage(msg, isError = false) {
  messages.textContent = msg;
  messages.style.color = isError ? "red" : "green";
  setTimeout(() => messages.textContent = "", 3000);
}

function clearForm() {
  form.reset();
  inputId.value = "";
  btnSave.textContent = "Save Customer";
  btnDelete.style.display = "none";
}

btnClear.addEventListener("click", clearForm);

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  
  const id = inputId.value;
  const personData = {
    first_name: inputFirstName.value,
    last_name: inputLastName.value,
    email: inputEmail.value,
    phone: inputPhone.value,
    birth_date: inputBirthDate.value || null
  };

  try {
    const url = id ? `/api/persons/${id}` : "/api/persons";
    const method = id ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(personData)
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to save");

    showMessage(id ? "Customer updated!" : "Customer added!");
    clearForm();
    loadCustomers();
  } catch (err) {
    showMessage(err.message, true);
  }
});

btnDelete.addEventListener("click", async () => {
  const id = inputId.value;
  if (!id) return;
  
  if (!confirm("Are you sure you want to delete this customer?")) return;

  try {
    const res = await fetch(`/api/persons/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || "Failed to delete");

    showMessage("Customer deleted!");
    clearForm();
    loadCustomers();
  } catch (err) {
    showMessage(err.message, true);
  }
});

function selectCustomer(person) {
  inputId.value = person.id;
  inputFirstName.value = person.first_name;
  inputLastName.value = person.last_name;
  inputEmail.value = person.email;
  inputPhone.value = person.phone || "";
  
  if (person.birth_date) {
    inputBirthDate.value = new Date(person.birth_date).toISOString().split('T')[0];
  } else {
    inputBirthDate.value = "";
  }

  btnSave.textContent = "Update Customer";
  btnDelete.style.display = "inline-block";
}

async function loadCustomers() {
  const container = document.getElementById("customer-list");

  try {
    const res = await fetch("/api/persons");

    if (!res.ok) {
      throw new Error("Failed to fetch data");
    }

    const data = await res.json();

    // Clear placeholder
    container.innerHTML = "";

    if (data.length === 0) {
      container.innerHTML = "<p>No customers found.</p>";
      return;
    }

    // Create simple list
    data.forEach(person => {
      const div = document.createElement("div");
      div.className = "customer-card";

      div.innerHTML = `
        <strong>${person.first_name} ${person.last_name}</strong><br>
        Email: ${person.email}<br>
        Phone: ${person.phone || "-"}
      `;

      div.addEventListener("click", () => selectCustomer(person));

      container.appendChild(div);
    });

  } catch (err) {
    console.error(err);
    container.innerHTML = "<p style='color:red;'>Error loading data</p>";
  }
}

// Run on page load
loadCustomers();