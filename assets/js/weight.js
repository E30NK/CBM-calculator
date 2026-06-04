document.addEventListener("DOMContentLoaded", () => {
  const weightInput = document.getElementById("weight");
  const quantityInput = document.getElementById("weight-quantity");
  const shippingCostInput = document.getElementById("weight-shipping-cost");
  const calcBtn = document.getElementById("weight-calc-btn");
  const clearBtn = document.getElementById("clear-weight-btn");
  const weightResult = document.getElementById("weight-result");
  const shippingResult = document.getElementById("shipping-result");

  if (!calcBtn) return;

  function formatNumber(input) {
    let value = input.value.replace(/\D/g, "");
    value = value.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    input.value = value;
  }

  function formatNumberWithSeparators(num) {
    let str = num.toString().replace(/,/g, "");
    str = str.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    return str;
  }

  function calculateWeight() {
    const weight = parseFloat(weightInput.value.replace(/,/g, ""));
    const quantity = parseInt(quantityInput.value.replace(/,/g, ""));
    const shippingCost =
      parseFloat(shippingCostInput.value.replace(/,/g, "")) || 0;

    if (isNaN(weight) || isNaN(quantity) || weight <= 0 || quantity <= 0) {
      alert("لطفاً وزن و تعداد را به درستی وارد کنید.");
      return;
    }

    const totalWeight = weight * quantity;
    const totalShippingCost = totalWeight * shippingCost;

    const formattedWeight = formatNumberWithSeparators(totalWeight.toFixed(2));
    weightResult.textContent = `وزن کل: ${formattedWeight} کیلوگرم`;

    if (shippingCost) {
      const formattedShippingCost = formatNumberWithSeparators(
        totalShippingCost.toFixed(0)
      );
      shippingResult.textContent = `کرایه کل: ${formattedShippingCost} تومان`;
    } else {
      shippingResult.textContent = "کرایه کل: —";
    }
  }

  function clearInputs() {
    weightInput.value = "";
    quantityInput.value = "1";
    shippingCostInput.value = "";
    weightResult.textContent = "وزن کل: —";
    shippingResult.textContent = "کرایه کل: —";
  }

  calcBtn.addEventListener("click", calculateWeight);
  clearBtn.addEventListener("click", clearInputs);

  quantityInput.addEventListener("input", (e) => {
    formatNumber(e.target);
  });

  shippingCostInput.addEventListener("input", (e) => {
    formatNumber(e.target);
  });
});
