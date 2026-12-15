/** Ödeme sayfası — onerilen-arayuz paleti (globals token tanımlarına dokunmaz) */
export function CheckoutThemeStyles() {
  return (
    <style>{`
        .brand-ui.checkout-page {
          --ck-forest: #1c392d;
          --ck-honey: #ab7340;
          --ck-honey-deep: #92531d;
          --ck-summary-bg: #fffaf0;
          --ck-cream-card: #f6eedc;
          --ck-input-bg: #ffffff;
          --ck-radius-field: 11px;
          --ck-radius-card: 14px;
          --ck-border: var(--brand-color-outline, #e4ddd2);
        }
        .checkout-page {
          box-sizing: border-box;
          width: 100%;
          max-width: 100%;
          min-width: 0;
        }
        .checkout-page .ck-eyebrow {
          font-family: var(--font-body-md);
          font-size: 13px;
          font-weight: 600;
          color: var(--ck-honey);
          margin: 0 0 12px;
          letter-spacing: normal;
        }
        .checkout-page .ck-title {
          font-family: var(--font-headline-lg);
          color: var(--ck-forest);
          font-size: clamp(1.75rem, 4.5vw, 2.75rem);
          font-weight: 500;
          line-height: 1.12;
          margin: 0;
        }
        .checkout-page .ck-section-title {
          font-family: var(--font-headline-lg);
          color: var(--ck-forest);
          font-size: 1.25rem;
          font-weight: 500;
          margin: 0 0 1.25rem;
        }
        .checkout-page .ck-label {
          display: block;
          font-family: var(--font-body-md);
          font-size: 13px;
          font-weight: 500;
          color: var(--brand-color-on-surface);
          margin-bottom: 8px;
        }
        .checkout-page .ck-field {
          width: 100%;
          padding: 14px 16px;
          background: var(--ck-input-bg);
          border: 1px solid var(--ck-border);
          border-radius: var(--ck-radius-field);
          color: var(--brand-color-on-surface);
          font-size: 15px;
          font-family: var(--font-body-md);
          outline: none;
          transition: box-shadow 0.2s, border-color 0.2s;
        }
        .checkout-page .ck-field:focus-visible {
          border-color: var(--ck-forest);
          box-shadow: 0 0 0 2px color-mix(in srgb, var(--ck-forest) 22%, transparent);
        }
        .checkout-page .ck-login-card {
          margin-bottom: 28px;
          padding: 16px 18px;
          border: 1px solid var(--ck-border);
          border-radius: var(--ck-radius-card);
          background: var(--ck-cream-card);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          flex-wrap: wrap;
          font-family: var(--font-body-md);
          font-size: 14px;
          color: var(--brand-color-on-surface);
          line-height: 1.55;
        }
        .checkout-page .ck-link {
          color: var(--ck-honey-deep);
          font-family: var(--font-body-md);
          font-size: 14px;
          font-weight: 600;
          text-decoration: none;
          letter-spacing: normal;
          text-transform: none;
        }
        .checkout-page .ck-link:hover {
          text-decoration: underline;
          text-underline-offset: 3px;
        }
        .checkout-page .ck-legal {
          font-size: 13px;
          color: var(--brand-color-on-surface-muted);
          line-height: 1.65;
          margin: 0 0 20px;
          padding: 16px 18px;
          border: 1px solid var(--ck-border);
          border-radius: var(--ck-radius-card);
          background: var(--ck-cream-card);
        }
        .checkout-page .ck-btn-primary {
          width: 100%;
          padding: 16px 24px;
          border: none;
          border-radius: 9999px;
          background: var(--ck-forest);
          color: #fdfbf6;
          font-family: var(--font-body-md);
          font-size: 15px;
          font-weight: 600;
          letter-spacing: normal;
          text-transform: none;
          cursor: pointer;
          transition: background-color 0.2s;
        }
        .checkout-page .ck-btn-primary:hover:not(:disabled) {
          background: var(--brand-color-primary-hover, #243d2c);
        }
        .checkout-page .ck-btn-primary:disabled {
          opacity: 0.65;
          cursor: wait;
        }
        .checkout-page .ck-btn-coupon {
          padding: 0 14px;
          min-height: 44px;
          background: transparent;
          border: 1px solid var(--ck-forest);
          border-radius: var(--ck-radius-field);
          color: var(--ck-forest);
          font-family: var(--font-body-md);
          font-size: 14px;
          font-weight: 600;
          letter-spacing: normal;
          text-transform: none;
          white-space: nowrap;
          cursor: pointer;
        }
        .checkout-page .ck-btn-coupon:disabled {
          opacity: 0.45;
          cursor: not-allowed;
        }
        .checkout-grid {
          display: grid;
          grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
          gap: 56px;
          align-items: start;
          width: 100%;
          min-width: 0;
        }
        .checkout-grid > form,
        .checkout-grid > aside,
        .checkout-grid > .checkout-summary-mobile-wrap {
          min-width: 0;
          max-width: 100%;
        }
        .checkout-summary {
          position: sticky;
          top: 108px;
          box-sizing: border-box;
          background-color: var(--ck-summary-bg);
          padding: clamp(18px, 4vw, 28px);
          border: 1px solid var(--ck-border);
          border-radius: var(--ck-radius-card);
        }
        .checkout-summary--desktop { display: block; }
        .checkout-summary-mobile-wrap { display: none; }
        .checkout-mobile-toggle {
          display: flex;
          width: 100%;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 14px 16px;
          border: 1px solid var(--ck-border);
          border-radius: var(--ck-radius-card);
          background: var(--ck-summary-bg);
          text-align: left;
          font-family: var(--font-body-md);
          font-size: 15px;
          font-weight: 500;
          color: var(--ck-forest);
          cursor: pointer;
        }
        .checkout-mobile-toggle:focus-visible {
          outline: 2px solid var(--ck-forest);
          outline-offset: 2px;
        }
        .checkout-mobile-toggle-chevron {
          flex-shrink: 0;
          transition: transform 0.2s;
        }
        .checkout-mobile-toggle-chevron.is-open {
          transform: rotate(180deg);
        }
        .checkout-summary-mobile-panel {
          margin-top: 10px;
          box-sizing: border-box;
        }
        .checkout-line-row {
          display: flex;
          gap: 12px;
          min-width: 0;
          padding-bottom: 16px;
          margin-bottom: 16px;
          border-bottom: 1px solid var(--ck-border);
        }
        .checkout-line-row .checkout-line-body {
          flex: 1 1 0;
          min-width: 0;
        }
        .checkout-line-title {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .checkout-page .ck-summary-heading {
          font-family: var(--font-headline-lg);
          font-size: 1.125rem;
          font-weight: 500;
          color: var(--ck-forest);
          margin: 0 0 20px;
        }
        .checkout-page .ck-kdv-row {
          color: var(--brand-color-on-surface-muted) !important;
          font-size: 13px !important;
        }
        .checkout-page .ck-shipping-free {
          color: var(--ck-forest);
          font-weight: 600;
        }
        .checkout-page .ck-thumb {
          border-radius: 10px;
          overflow: hidden;
        }
        .checkout-page .ck-payment-option {
          display: block;
          width: 100%;
          text-align: left;
          padding: 18px 20px;
          border: 1px solid var(--ck-border);
          border-radius: var(--ck-radius-card);
          background: var(--ck-input-bg);
          margin-bottom: 12px;
          cursor: pointer;
          transition: border-color 0.15s, background-color 0.15s;
        }
        .checkout-page .ck-payment-option[aria-pressed="true"] {
          border-color: var(--ck-forest);
          background: var(--ck-cream-card);
        }
        .checkout-coupon-row {
          display: flex;
          gap: 8px;
          min-width: 0;
          width: 100%;
        }
        .checkout-coupon-row input {
          flex: 1 1 0;
          min-width: 0;
          width: 0;
        }
        .checkout-coupon-row button {
          flex: 0 0 auto;
        }
        .form-row-2 {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 16px;
        }
        .checkout-page .ck-section {
          margin-bottom: 44px;
        }
        @media (max-width: 768px) {
          .checkout-grid {
            grid-template-columns: minmax(0, 1fr);
            gap: 28px;
          }
          .checkout-summary--desktop { display: none !important; }
          .checkout-summary-mobile-wrap {
            display: block;
            grid-row: 1;
          }
          .checkout-grid > form { grid-row: 2; }
          .form-row-2 { grid-template-columns: minmax(0, 1fr); }
        }
      `}</style>
  )
}