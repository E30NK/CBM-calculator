document.addEventListener("DOMContentLoaded", () => {
  const calcBtn = document.getElementById("calc-container-price");
  const clearBtn = document.getElementById("clear-container-price");
  const containerPriceInput = document.getElementById("container-price");
  const unitsPerContainerDiv = document.getElementById("units-per-container");
  const pricePerUnitDiv = document.getElementById("price-per-unit");

  if (!calcBtn) return;

  if (localStorage.getItem("containerPrice")) {
    containerPriceInput.value = localStorage.getItem("containerPrice");
  }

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

  function showUnitsPerContainer() {
    const length = parseFloat(localStorage.getItem("length"));
    const width = parseFloat(localStorage.getItem("width"));
    const height = parseFloat(localStorage.getItem("height"));

    if (isNaN(length) || isNaN(width) || isNaN(height)) {
      unitsPerContainerDiv.innerText = "تعداد واحد در کانتینر: ابتدا حجم را محاسبه کنید";
      return;
    }

    const unitVolume = (length * width * height) / 1000000;
    const containerVolume = 67.5;
    const unitsPerContainer = Math.floor(containerVolume / unitVolume);

    unitsPerContainerDiv.innerText = `تعداد واحد در کانتینر: ${formatNumberWithSeparators(unitsPerContainer)} واحد`;
  }

  showUnitsPerContainer();
  document.addEventListener("volumeCalculated", showUnitsPerContainer);

  containerPriceInput.addEventListener("input", function () {
    formatNumber(this);
  });

  calcBtn.addEventListener("click", () => {
    const containerPrice = parseFloat(
      containerPriceInput.value.replace(/,/g, "")
    );

    if (isNaN(containerPrice) || containerPrice <= 0) {
      alert("لطفاً قیمت کانتینر را به درستی وارد کنید.");
      return;
    }

    localStorage.setItem("containerPrice", containerPriceInput.value);

    const length = parseFloat(localStorage.getItem("length"));
    const width = parseFloat(localStorage.getItem("width"));
    const height = parseFloat(localStorage.getItem("height"));

    if (isNaN(length) || isNaN(width) || isNaN(height)) {
      alert("لطفاً ابتدا ابعاد کالا را در بخش حجم وارد و محاسبه کنید.");
      return;
    }

    const unitVolume = (length * width * height) / 1000000;
    const containerVolume = 67.5;
    const unitsPerContainer = Math.floor(containerVolume / unitVolume);
    const pricePerUnit = containerPrice / unitsPerContainer;

    showUnitsPerContainer();
    pricePerUnitDiv.innerText = `قیمت هر واحد: ${formatNumberWithSeparators(Math.round(pricePerUnit))} تومان`;
  });

  clearBtn.addEventListener("click", () => {
    containerPriceInput.value = "";
    pricePerUnitDiv.innerText = "قیمت هر واحد: —";
    localStorage.removeItem("containerPrice");
    showUnitsPerContainer();
  });
});
