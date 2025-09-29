// Navigation Enhancement Script - Loaded asynchronously to avoid blocking critical path
// This script provides progressive enhancement for navigation functionality

(function() {
  'use strict';
  
  console.log('🚀 Loading navigation enhancement - v20250107-003');
  
  let isInitialized = false;
  
  function initNavigation() {
    if (isInitialized) {
      console.log('⚠️ Navigation already initialized, skipping');
      return;
    }
    
    console.log('🔧 Initializing navigation system...');
    
    // Ensure all popover menus are hidden on initialization
    document.querySelectorAll('.popover-menu').forEach(menu => {
      menu.style.display = 'none';
      menu.classList.remove('js-visible');
    });
    
    // Ensure all popover triggers are in closed state
    document.querySelectorAll('.popover-trigger').forEach(trigger => {
      trigger.setAttribute('aria-expanded', 'false');
    });
    
    // Desktop popover functionality
    function initDesktopPopovers() {
      const popoverTriggers = document.querySelectorAll('.popover-trigger');
      console.log('🖥️ Found desktop popover triggers:', popoverTriggers.length);
      
      popoverTriggers.forEach(trigger => {
        trigger.addEventListener('click', function(e) {
          e.preventDefault();
          e.stopPropagation();
          
          const popoverId = this.getAttribute('popovertarget');
          const popover = document.getElementById(popoverId);
          
          if (popover) {
            const isOpen = popover.classList.contains('js-visible');
            
            // Close all other popovers
            document.querySelectorAll('.popover-menu').forEach(p => {
              p.classList.remove('js-visible');
              p.style.display = 'none';
            });
            document.querySelectorAll('.popover-trigger').forEach(t => t.setAttribute('aria-expanded', 'false'));
            
            // Toggle current popover
            if (!isOpen) {
              // Get trigger position first to avoid forced reflow
              const triggerRect = this.getBoundingClientRect();
              
              // Batch all style changes to prevent forced reflows
              requestAnimationFrame(() => {
                // Apply all styles in one batch
                Object.assign(popover.style, {
                  cssText: '',
                  position: 'fixed',
                  zIndex: '99999',
                  display: 'block',
                  opacity: '0',
                  visibility: 'hidden',
                  transform: 'scale(0.95) translateY(0.5rem)',
                  top: (triggerRect.bottom + 8) + 'px',
                  left: triggerRect.left + 'px',
                  width: '20rem'
                });
                
                // Trigger animation on next frame to avoid forced reflow
                requestAnimationFrame(() => {
                  popover.style.opacity = '1';
                  popover.style.transform = 'scale(1) translateY(0)';
                });
              });
              
              // Apply styling
              popover.style.background = 'white';
              popover.style.border = '1px solid #e5e7eb';
              popover.style.color = '#374151';
              popover.style.boxShadow = '0 10px 25px rgba(0, 0, 0, 0.1)';
              
              popover.classList.add('js-visible');
              this.setAttribute('aria-expanded', 'true');
            }
          }
        });
      });
    }
    
    // Close popovers when clicking outside
    document.addEventListener('click', function(e) {
      if (!e.target.closest('.popover-trigger') && !e.target.closest('.popover-menu')) {
        document.querySelectorAll('.popover-menu').forEach(p => {
          p.classList.remove('js-visible');
          p.style.display = 'none';
        });
        document.querySelectorAll('.popover-trigger').forEach(t => t.setAttribute('aria-expanded', 'false'));
      }
    });
    
    // Reposition popovers on window resize with debouncing
    let resizeTimeout;
    window.addEventListener('resize', function() {
      // Debounce resize events to prevent excessive reflows
      clearTimeout(resizeTimeout);
      resizeTimeout = setTimeout(() => {
        requestAnimationFrame(() => {
          document.querySelectorAll('.popover-menu.js-visible').forEach(popover => {
            const trigger = document.querySelector(`[popovertarget="${popover.id}"]`);
            if (trigger) {
              const triggerRect = trigger.getBoundingClientRect();
              // Batch all style changes
              Object.assign(popover.style, {
                top: (triggerRect.bottom + 8) + 'px',
                left: triggerRect.left + 'px',
                position: 'fixed',
                zIndex: '99999',
                width: '20rem'
              });
            }
          });
        });
      }, 16); // ~60fps debounce
    });
    
    // Mobile menu functionality
    function initMobileMenu() {
      const mobileMenuButton = document.querySelector('.mobile-menu-button');
      const mobileMenu = document.querySelector('#mobile-menu');
      const openIcon = document.querySelector('#mobile-menu-open');
      const closeIcon = document.querySelector('#mobile-menu-close');
      
      console.log('📱 Mobile menu elements found:', {
        button: !!mobileMenuButton,
        menu: !!mobileMenu,
        openIcon: !!openIcon,
        closeIcon: !!closeIcon
      });
      
      if (mobileMenuButton && mobileMenu) {
        mobileMenuButton.addEventListener('click', function(e) {
          e.preventDefault();
          e.stopPropagation();
          
          const isOpen = mobileMenu.classList.contains('js-visible');
          
          if (isOpen) {
            // Close menu
            mobileMenu.classList.remove('js-visible');
            mobileMenu.style.display = 'none';
            if (openIcon) openIcon.style.display = 'block';
            if (closeIcon) closeIcon.style.display = 'none';
            mobileMenuButton.setAttribute('aria-expanded', 'false');
            document.body.style.overflow = '';
          } else {
            // Open menu
            mobileMenu.classList.add('js-visible');
            mobileMenu.style.display = 'block';
            if (openIcon) openIcon.style.display = 'none';
            if (closeIcon) closeIcon.style.display = 'block';
            mobileMenuButton.setAttribute('aria-expanded', 'true');
            document.body.style.overflow = 'hidden';
          }
        });
        
        // Handle mobile dropdown triggers
        const dropdownTriggers = document.querySelectorAll('.mobile-dropdown-trigger');
        console.log('📱 Found mobile dropdown triggers:', dropdownTriggers.length);
        
        dropdownTriggers.forEach(trigger => {
          trigger.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            
            const targetId = this.getAttribute('data-target');
            const dropdown = document.querySelector(`#${targetId}`);
            const arrow = this.querySelector('.mobile-dropdown-arrow');
            
            if (dropdown) {
              const isOpen = dropdown.style.display === 'block';
              
              // Close all other dropdowns
              document.querySelectorAll('.mobile-dropdown-menu').forEach(menu => {
                menu.style.display = 'none';
              });
              document.querySelectorAll('.mobile-dropdown-trigger').forEach(btn => {
                btn.setAttribute('aria-expanded', 'false');
                const btnArrow = btn.querySelector('.mobile-dropdown-arrow');
                if (btnArrow) btnArrow.style.transform = 'rotate(0deg)';
              });
              
              if (!isOpen) {
                dropdown.style.display = 'block';
                this.setAttribute('aria-expanded', 'true');
                if (arrow) arrow.style.transform = 'rotate(180deg)';
              }
            }
          });
        });
        
        // Close mobile menu when clicking outside
        document.addEventListener('click', function(e) {
          if (!e.target.closest('.mobile-dropdown-trigger') && !e.target.closest('.mobile-dropdown-menu')) {
            document.querySelectorAll('.mobile-dropdown-menu').forEach(menu => {
              menu.style.display = 'none';
            });
            document.querySelectorAll('.mobile-dropdown-trigger').forEach(btn => {
              btn.setAttribute('aria-expanded', 'false');
              const arrow = btn.querySelector('.mobile-dropdown-arrow');
              if (arrow) arrow.style.transform = 'rotate(0deg)';
            });
          }
        });
      }
    }
    
    // Initialize all navigation features
    initDesktopPopovers();
    initMobileMenu();
    
    isInitialized = true;
    console.log('✅ Navigation system initialized successfully');
  }
  
  // Initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initNavigation);
  } else {
    initNavigation();
  }
  
})();