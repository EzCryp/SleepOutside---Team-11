import { loadHeaderFooter, validateEmail, validateZip, validateCardNumber, validateExpiration, validateCVV, showError, clearErrors, alertMessage } from "./utils.mjs";
import CheckoutProcess from "./CheckoutProcess.mjs";
import { updateCartCount } from "./CartCount.mjs";

loadHeaderFooter().then(() => {
  updateCartCount();
});

// Initialize checkout process
const checkout = new CheckoutProcess("so-cart", ".order-summary");
checkout.init();

// Recalculate totals after ZIP code is entered and implement validation/submit
document.addEventListener("DOMContentLoaded", () => {
  const zipInput = document.querySelector("#zip");
  if (zipInput) {
    zipInput.addEventListener("blur", () => {
      // Quick validation for zip and recalc totals
      if (validateZip(zipInput.value)) {
        checkout.calculateOrderTotal();
      }
    });
  }

  const checkoutForm = document.querySelector("#checkout-form");
  if (checkoutForm) {
    checkoutForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      clearErrors(checkoutForm);

      // Field references
      const fields = {
        fname: document.querySelector('#fname'),
        lname: document.querySelector('#lname'),
        email: document.querySelector('#email'),
        street: document.querySelector('#street'),
        city: document.querySelector('#city'),
        state: document.querySelector('#state'),
        zip: document.querySelector('#zip'),
        cardNumber: document.querySelector('#cardNumber'),
        expiration: document.querySelector('#expiration'),
        cvv: document.querySelector('#cvv')
      };

      let valid = true;

      // Basic required checks
      ['fname','lname','email','street','city','state','zip','cardNumber','expiration','cvv'].forEach(k => {
        const el = fields[k];
        if (!el) return;
        if (!el.value || el.value.trim() === '') {
          showError(el, 'This field is required');
          valid = false;
        }
      });

      // Email
      if (fields.email && fields.email.value && !validateEmail(fields.email.value)) {
        showError(fields.email, 'Enter a valid email address');
        valid = false;
      }

      // Zip
      if (fields.zip && fields.zip.value && !validateZip(fields.zip.value)) {
        showError(fields.zip, 'Enter a valid ZIP code (12345 or 12345-6789)');
        valid = false;
      }

      // Card number
      if (fields.cardNumber && fields.cardNumber.value && !validateCardNumber(fields.cardNumber.value)) {
        showError(fields.cardNumber, 'Enter a 16-digit card number (numbers only)');
        valid = false;
      }

      // Expiration
      if (fields.expiration && fields.expiration.value && !validateExpiration(fields.expiration.value)) {
        showError(fields.expiration, 'Enter a valid expiration date MM/YY or MM/YYYY');
        valid = false;
      }

      // CVV
      if (fields.cvv && fields.cvv.value && !validateCVV(fields.cvv.value)) {
        showError(fields.cvv, 'Enter a 3 or 4 digit CVV');
        valid = false;
      }

      if (!valid) {
        alertMessage('Please fix the highlighted errors and try again.', true, 'error');
        return;
      }

      // Disable submit button to prevent duplicate submissions
      const submitBtn = checkoutForm.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;

      // Call checkout process
      const result = await checkout.checkout();
      if (result && result.ok) {
        alertMessage('Order submitted successfully! Thank you for your purchase.', true, 'success');
        // Clear cart
        try {
          localStorage.removeItem('so-cart');
          updateCartCount();
        } catch (err) {
          console.warn('Could not clear cart after checkout', err);
        }
        // Optionally redirect after short delay
        setTimeout(() => {
          window.location.href = '/index.html';
        }, 2500);
      } else {
        const errMsg = result?.message || result?.response?.message || 'Checkout failed. Please try again later.';
        alertMessage(errMsg, true, 'error');
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }
});
