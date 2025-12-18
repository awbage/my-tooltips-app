(function () {
  const SUPABASE_URL = 'https://okvtotrptpeyayououex.supabase.co';
  // ИСПРАВЛЕН КЛЮЧ!
  const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9rdnRvdHJwdHBleWF5b3VvdWV4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjU3OTcwMzEsImV4cCI6MjA4MTM3MzAzMX0.xCXIlbxOIU2AGsJQF755hbWVOtQNdiDWhhKNwyJs4b4';

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap);
  } else {
    bootstrap();
  }

  function bootstrap() {
    loadPopper().then(init);
  }

  function loadPopper() {
    return new Promise((resolve) => {
      if (window.Popper) {
        resolve();
        return;
      }

      const script = document.createElement('script');
      script.src = 'https://unpkg.com/@popperjs/core@2/dist/umd/popper.min.js';
      script.async = true;
      script.onload = resolve;
      document.head.appendChild(script);
    });
  }

  async function init() {
    const projectId = getProjectIdFromScriptTag();
    if (!projectId) {
      console.warn('Tooltip SDK: project ID not found');
      return;
    }

    console.log('Tooltip SDK: initializing with project ID:', projectId);

    const rules = await fetchTooltipRules(projectId);
    if (!rules || rules.length === 0) {
      console.log('Tooltip SDK: no tooltips found for current page');
      return;
    }

    console.log(`Tooltip SDK: found ${rules.length} tooltip(s) for current page`);

    const targets = findTargets(rules);

    if (targets.length === 0) {
      console.warn('Tooltip SDK: no matching elements found on page');
      return;
    }

    console.log(`Tooltip SDK: initialized ${targets.length} tooltip(s)`);

    targets.forEach(({ element, rule }) => {
      createTooltip(element, rule);
    });
  }

  function getProjectIdFromScriptTag() {
    console.log('=== DEBUG: Getting Project ID ===');
    
    // Вариант 1: Глобальная переменная
    if (window.TOOLTIP_PROJECT_ID) {
      console.log('✅ Found via global variable:', window.TOOLTIP_PROJECT_ID);
      return window.TOOLTIP_PROJECT_ID;
    }
    
    // Вариант 2: Ищем все скрипты с sdk.js
    const scripts = document.querySelectorAll('script[src*="sdk.js"]');
    console.log('Found scripts:', scripts.length);
    
    for (const script of scripts) {
      console.log('Checking script:', script.src);
      
      if (script.dataset.projectId) {
        console.log('✅ Found via data-attribute:', script.dataset.projectId);
        return script.dataset.projectId;
      }
      
      if (script.src) {
        try {
          const url = new URL(script.src);
          const id = url.searchParams.get('id') || url.searchParams.get('project_id');
          if (id) {
            console.log('✅ Found via query param:', id);
            return id;
          }
        } catch (e) {
          console.error('Error parsing URL:', e);
        }
      }
    }
    
    // Вариант 3: document.currentScript
    const currentScript = document.currentScript;
    if (currentScript) {
      console.log('currentScript available:', currentScript);
      
      if (currentScript.dataset.projectId) {
        console.log('✅ Found via currentScript data-attribute:', currentScript.dataset.projectId);
        return currentScript.dataset.projectId;
      }
      
      if (currentScript.src) {
        try {
          const url = new URL(currentScript.src);
          const id = url.searchParams.get('id') || url.searchParams.get('project_id');
          if (id) {
            console.log('✅ Found via currentScript query param:', id);
            return id;
          }
        } catch (e) {}
      }
    } else {
      console.warn('document.currentScript is null');
    }

    console.error('❌ No project ID found!');
    return null;
  }

  async function fetchTooltipRules(projectId) {
    try {
      console.log('Tooltip SDK: fetching config for project ID:', projectId);
      
      const response = await fetch(
        `${SUPABASE_URL}/rest/v1/projects?select=config&id=eq.${projectId}`,
        {
          headers: {
            apikey: SUPABASE_ANON_KEY,
            Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
          },
        }
      );

      console.log('Response status:', response.status);

      if (!response.ok) {
        console.error('Failed to fetch config, status:', response.status);
        const errorText = await response.text();
        console.error('Error response:', errorText);
        return [];
      }

      const data = await response.json();
      console.log('Tooltip SDK: received data:', data);
      
      if (data.length === 0) {
        console.warn('Tooltip SDK: project not found in database');
        return [];
      }

      if (!data[0].config || !Array.isArray(data[0].config)) {
        console.warn('Tooltip SDK: no valid config found for project');
        return [];
      }

      const pages = data[0].config;
      const currentPath = window.location.pathname;

      console.log(`Tooltip SDK: current path is "${currentPath}"`);
      console.log('Tooltip SDK: available paths in config:', pages.map(p => p.path));

      const matchingPage = pages.find(page => {
        if (!page.path || !page.tooltips || !Array.isArray(page.tooltips)) {
          return false;
        }
        return currentPath === page.path || currentPath.startsWith(page.path + '/');
      });

      if (!matchingPage) {
        console.log(`Tooltip SDK: no tooltips configured for path "${currentPath}"`);
        return [];
      }

      console.log(`Tooltip SDK: found matching page with ${matchingPage.tooltips.length} tooltips`);

      const allTooltips = matchingPage.tooltips.map(t => ({
        id: t.id,
        selector: t.selector,
        text: t.content,
        placement: t.placement || 'top',
      }));

      return allTooltips;
    } catch (err) {
      console.error('Tooltip SDK: failed to fetch config', err);
      return [];
    }
  }

  function findTargets(rules) {
    const result = [];

    rules.forEach((rule) => {
      const element = smartFindElement(rule.selector);

      if (element) {
        result.push({
          element: element,
          rule,
        });
      } else {
        console.warn(`Tooltip SDK: element not found for selector "${rule.selector}"`);
      }
    });

    return result;
  }

  function smartFindElement(selector) {
    if (!selector) return null;

    let element = document.querySelector(`[data-tooltip="${selector}"]`);
    if (element) {
      console.log(`Tooltip SDK: found element via data-tooltip="${selector}"`);
      return element;
    }

    if (!/[.#\[\]\s>+~:]/.test(selector)) {
      element = document.getElementById(selector);
      if (element) {
        console.log(`Tooltip SDK: found element via ID #${selector}`);
        return element;
      }
    }

    if (selector.startsWith('.')) {
      try {
        element = document.querySelector(selector);
        if (element) {
          console.log(`Tooltip SDK: found element via class selector "${selector}"`);
          return element;
        }
      } catch (e) {}
    }

    if (!selector.startsWith('.') && !selector.startsWith('#') && !/[.#\[\]\s>+~:]/.test(selector)) {
      try {
        element = document.querySelector(`.${selector}`);
        if (element) {
          console.log(`Tooltip SDK: found element via assumed class ".${selector}"`);
          return element;
        }
      } catch (e) {}
    }

    try {
      element = document.querySelector(selector);
      if (element) {
        console.log(`Tooltip SDK: found element via direct selector "${selector}"`);
        return element;
      }
    } catch (e) {
      console.warn(`Tooltip SDK: invalid selector "${selector}"`, e);
    }

    return null;
  }

  function createTooltip(target, rule) {
    const tooltip = buildTooltip(rule.text);
    document.body.appendChild(tooltip);

    const popperInstance = Popper.createPopper(target, tooltip, {
      placement: rule.placement,
      modifiers: [
        {
          name: 'offset',
          options: {
            offset: [0, 10],
          },
        },
        {
          name: 'preventOverflow',
          options: {
            padding: 8,
          },
        },
      ],
    });

    setupTooltipInteractions(target, tooltip, popperInstance);
  }

  function parseContent(text) {
    if (!text) return '';

    // Заменяем \n на <br>
    let html = text.replace(/\n/g, '<br>');

    // Обрабатываем жирный текст **text** или __text__
    html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/__(.+?)__/g, '<strong>$1</strong>');

    // Обрабатываем курсив *text* или _text_
    html = html.replace(/\*(.+?)\*/g, '<em>$1</em>');
    html = html.replace(/_(.+?)_/g, '<em>$1</em>');

    // Обрабатываем ссылки - сначала полные URL с протоколом
    html = html.replace(
      /(https?:\/\/[^\s<]+)/g,
      '<a href="$1" target="_blank" rel="noopener noreferrer" style="color: #60a5fa; text-decoration: underline;">$1</a>'
    );

    // Обрабатываем URL без протокола (www.example.com)
    html = html.replace(
      /(?<!https?:\/\/)(www\.[^\s<]+)/g,
      '<a href="http://$1" target="_blank" rel="noopener noreferrer" style="color: #60a5fa; text-decoration: underline;">$1</a>'
    );

    return html;
  }

  function buildTooltip(text) {
    const tooltip = document.createElement('div');
    
    // Парсим контент и вставляем как HTML
    tooltip.innerHTML = parseContent(text);

    // Современный профессиональный дизайн
    tooltip.style.background = 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)';
    tooltip.style.color = '#f1f5f9';
    tooltip.style.padding = '12px 16px';
    tooltip.style.borderRadius = '8px';
    tooltip.style.fontSize = '14px';
    tooltip.style.lineHeight = '1.6';
    tooltip.style.maxWidth = '280px';
    tooltip.style.zIndex = '9999';
    tooltip.style.display = 'none';
    tooltip.style.pointerEvents = 'auto';
    tooltip.style.boxShadow = '0 10px 25px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.1)';
    tooltip.style.fontFamily = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    tooltip.style.backdropFilter = 'blur(10px)';

    // Стили для ссылок внутри тултипа
    const links = tooltip.querySelectorAll('a');
    links.forEach(link => {
      link.style.color = '#60a5fa';
      link.style.textDecoration = 'underline';
      link.style.transition = 'color 0.2s ease';
      
      link.addEventListener('mouseenter', () => {
        link.style.color = '#93c5fd';
      });
      
      link.addEventListener('mouseleave', () => {
        link.style.color = '#60a5fa';
      });
    });

    // Стрелка
    const arrow = document.createElement('div');
    arrow.setAttribute('data-popper-arrow', '');
    arrow.style.position = 'absolute';
    arrow.style.width = '10px';
    arrow.style.height = '10px';
    arrow.style.background = '#1e293b';
    arrow.style.transform = 'rotate(45deg)';
    arrow.style.boxShadow = '0 0 0 1px rgba(255, 255, 255, 0.1)';
    tooltip.appendChild(arrow);

    return tooltip;
  }

  function setupTooltipInteractions(target, tooltip, popperInstance) {
    let isHoveringTooltip = false;
    let hideTimeout = null;

    function show() {
      clearTimeout(hideTimeout);
      tooltip.style.display = 'block';
      popperInstance.update();
    }

    function hide() {
      hideTimeout = setTimeout(() => {
        if (!isHoveringTooltip) {
          tooltip.style.display = 'none';
        }
      }, 150);
    }

    target.addEventListener('mouseenter', show);
    target.addEventListener('mouseleave', hide);

    tooltip.addEventListener('mouseenter', () => {
      isHoveringTooltip = true;
      clearTimeout(hideTimeout);
    });

    tooltip.addEventListener('mouseleave', () => {
      isHoveringTooltip = false;
      hide();
    });

    const observer = new MutationObserver((mutations) => {
      if (!document.body.contains(target)) {
        tooltip.remove();
        popperInstance.destroy();
        observer.disconnect();
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });
  }
})();