// Shared FAQ Accordion initializer
// Attaches click handlers to elements with the class `faq-toggle`.
// Scopes interactions within the nearest `#faq-accordion` container if present.
(function initSharedFAQAccordion() {
  function bindAccordion(container) {
    const toggles = (container || document).querySelectorAll('.faq-toggle');
    toggles.forEach((toggle) => {
      if (toggle.dataset.faqBound === '1') return;
      toggle.dataset.faqBound = '1';

      toggle.addEventListener('click', function handleToggle() {
        const scope = this.closest('#faq-accordion') || (container || document);
        const targetId = this.getAttribute('data-target');
        const panel = targetId ? scope.querySelector(`#${CSS.escape(targetId)}`) : null;
        const icon = this.querySelector('.faq-icon');
        const isExpanded = this.getAttribute('aria-expanded') === 'true';

        // Close others within the same scope
        scope.querySelectorAll('.faq-toggle').forEach((other) => {
          if (other === this) return;
          const otherId = other.getAttribute('data-target');
          const otherPanel = otherId ? scope.querySelector(`#${CSS.escape(otherId)}`) : null;
          const otherIcon = other.querySelector('.faq-icon');
          other.setAttribute('aria-expanded', 'false');
          if (otherPanel) otherPanel.style.display = 'none';
          if (otherIcon) otherIcon.style.transform = 'rotate(0deg)';
        });

        // Toggle current
        if (!panel) return;
        if (isExpanded) {
          this.setAttribute('aria-expanded', 'false');
          panel.style.display = 'none';
          if (icon) icon.style.transform = 'rotate(0deg)';
        } else {
          this.setAttribute('aria-expanded', 'true');
          panel.style.display = 'block';
          if (icon) icon.style.transform = 'rotate(180deg)';
        }
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function onReady() {
      bindAccordion(document);
    });
  } else {
    bindAccordion(document);
  }
})();


