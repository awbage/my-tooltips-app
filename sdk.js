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

  function isMobileDevice() {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || 
           window.innerWidth <= 768;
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

    const isMobile = isMobileDevice();

    targets.forEach(({ element, rule }) => {
      if (isMobile) {
        addMobileIndicator(element, rule);
      }
      createTooltip(element, rule, isMobile);
    });
  }

  function addMobileIndicator(element, rule) {
    // Создаем контейнер для индикатора
    const indicator = document.createElement('div');
    indicator.className = 'tooltip-mobile-indicator';
    
    // Определяем позицию на основе placement
    const placement = rule.placement || 'top';
    let positionStyles = {};
    
    // Расстояние от края элемента
    const offset = '8px';
    
    if (placement.includes('top')) {
      positionStyles = { bottom: '100%', marginBottom: offset };
    } else if (placement.includes('bottom')) {
      positionStyles = { top: '100%', marginTop: offset };
    } else if (placement.includes('left')) {
      positionStyles = { right: '100%', marginRight: offset };
    } else if (placement.includes('right')) {
      positionStyles = { left: '100%', marginLeft: offset };
    } else {
      // По умолчанию сверху справа
      positionStyles = { top: '-8px', right: '-8px' };
    }
    
    // Горизонтальное выравнивание
    if (placement === 'top' || placement === 'bottom') {
      positionStyles.right = '0';
    } else if (placement === 'left' || placement === 'right') {
      positionStyles.top = '50%';
      positionStyles.transform = 'translateY(-50%)';
    }
    
    // Стили индикатора - иконка вопроса в круге
    indicator.style.position = 'absolute';
    indicator.style.width = '20px';
    indicator.style.height = '20px';
    indicator.style.background = '#3b82f6';
    indicator.style.borderRadius = '50%';
    indicator.style.zIndex = '1000';
    indicator.style.display = 'flex';
    indicator.style.alignItems = 'center';
    indicator.style.justifyContent = 'center';
    indicator.style.color = '#fff';
    indicator.style.fontSize = '12px';
    indicator.style.fontWeight = 'bold';
    indicator.style.fontFamily = 'Arial, sans-serif';
    indicator.style.cursor = 'pointer';
    indicator.style.boxShadow = '0 2px 8px rgba(59, 130, 246, 0.4)';
    indicator.style.transition = 'transform 0.2s ease, box-shadow 0.2s ease';
    indicator.textContent = '?';
    
    // Применяем позиционирование
    Object.assign(indicator.style, positionStyles);
    
    // Hover эффект
    indicator.addEventListener('mouseenter', () => {
      indicator.style.transform = positionStyles.transform 
        ? positionStyles.transform + ' scale(1.1)' 
        : 'scale(1.1)';
      indicator.style.boxShadow = '0 4px 12px rgba(59, 130, 246, 0.6)';
    });
    
    indicator.addEventListener('mouseleave', () => {
      indicator.style.transform = positionStyles.transform || 'none';
      indicator.style.boxShadow = '0 2px 8px rgba(59, 130, 246, 0.4)';
    });

    // Делаем элемент относительным, если он не позиционирован
    const position = window.getComputedStyle(element).position;
    if (position === 'static') {
      element.style.position = 'relative';
    }

    element.appendChild(indicator);
    
    return indicator;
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

  function extractYouTubeId(url) {
    // Поддержка различных форматов YouTube URL
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
      /youtube\.com\/watch\?.*v=([a-zA-Z0-9_-]{11})/,
    ];

    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match && match[1]) {
        return match[1];
      }
    }

    return null;
  }

  function createYouTubeEmbed(videoId, isMobile) {
    const iframe = document.createElement('iframe');
    iframe.src = `https://www.youtube.com/embed/${videoId}`;
    iframe.style.width = '100%';
    iframe.style.height = isMobile ? '200px' : '180px';
    iframe.style.border = 'none';
    iframe.style.borderRadius = '6px';
    iframe.style.marginTop = '8px';
    iframe.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture');
    iframe.setAttribute('allowfullscreen', 'true');
    return iframe;
  }

  function parseContent(text) {
    if (!text) return { html: '', hasVideo: false, videoId: null };

    let hasVideo = false;
    let videoId = null;

    // Заменяем \n на <br>
    let html = text.replace(/\n/g, '<br>');

    // Обрабатываем жирный текст **text** или __text__
    html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/__(.+?)__/g, '<strong>$1</strong>');

    // Обрабатываем курсив *text* или _text_
    html = html.replace(/\*(.+?)\*/g, '<em>$1</em>');
    html = html.replace(/_(.+?)_/g, '<em>$1</em>');

    // Ищем YouTube ссылки и извлекаем ID
    const youtubeMatch = html.match(/(https?:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11}))/);
    
    if (youtubeMatch) {
      videoId = extractYouTubeId(youtubeMatch[0]);
      hasVideo = true;
      // Удаляем YouTube ссылку из текста, заменяя на плейсхолдер
      html = html.replace(youtubeMatch[0], '[VIDEO_PLACEHOLDER]');
    }

    // Обрабатываем обычные ссылки - сначала полные URL с протоколом (но не YouTube)
    html = html.replace(
      /(https?:\/\/(?!(?:www\.)?(?:youtube\.com|youtu\.be))[^\s<]+)/g,
      '<a href="$1" target="_blank" rel="noopener noreferrer" style="color: #60a5fa; text-decoration: underline;">$1</a>'
    );

    // Обрабатываем URL без протокола (www.example.com, но не YouTube)
    html = html.replace(
      /(?<!https?:\/\/)(www\.(?!youtube\.com)[^\s<]+)/g,
      '<a href="http://$1" target="_blank" rel="noopener noreferrer" style="color: #60a5fa; text-decoration: underline;">$1</a>'
    );

    return { html, hasVideo, videoId };
  }

  function createTooltip(target, rule, isMobile) {
    const tooltip = buildTooltip(rule.text, isMobile);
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

    if (isMobile) {
      setupMobileTooltipInteractions(target, tooltip, popperInstance);
    } else {
      setupDesktopTooltipInteractions(target, tooltip, popperInstance);
    }
  }

  function buildTooltip(text, isMobile) {
    const tooltip = document.createElement('div');
    
    // Парсим контент
    const { html, hasVideo, videoId } = parseContent(text);
    
    // Если есть видео, увеличиваем ширину тултипа
    if (hasVideo) {
      tooltip.style.maxWidth = isMobile ? '90vw' : '400px';
    }

    // Создаем контейнер для текста
    const textContainer = document.createElement('div');
    textContainer.innerHTML = html.replace('[VIDEO_PLACEHOLDER]', '');
    tooltip.appendChild(textContainer);

    // Если есть видео, добавляем iframe
    if (hasVideo && videoId) {
      const videoEmbed = createYouTubeEmbed(videoId, isMobile);
      tooltip.appendChild(videoEmbed);
    }

    // Кнопка закрытия для мобильных
    if (isMobile) {
      const closeBtn = document.createElement('button');
      closeBtn.innerHTML = '×';
      closeBtn.style.position = 'absolute';
      closeBtn.style.top = '8px';
      closeBtn.style.right = '8px';
      closeBtn.style.background = 'rgba(255, 255, 255, 0.2)';
      closeBtn.style.border = 'none';
      closeBtn.style.borderRadius = '50%';
      closeBtn.style.width = '24px';
      closeBtn.style.height = '24px';
      closeBtn.style.fontSize = '18px';
      closeBtn.style.color = '#fff';
      closeBtn.style.cursor = 'pointer';
      closeBtn.style.display = 'flex';
      closeBtn.style.alignItems = 'center';
      closeBtn.style.justifyContent = 'center';
      closeBtn.style.padding = '0';
      closeBtn.style.lineHeight = '1';
      closeBtn.setAttribute('aria-label', 'Close tooltip');
      
      closeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        tooltip.style.display = 'none';
      });
      
      tooltip.appendChild(closeBtn);
    }

    // Современный профессиональный дизайн
    tooltip.style.background = 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)';
    tooltip.style.color = '#f1f5f9';
    tooltip.style.padding = isMobile ? '16px' : '12px 16px';
    tooltip.style.borderRadius = '8px';
    tooltip.style.fontSize = isMobile ? '15px' : '14px';
    tooltip.style.lineHeight = '1.6';
    tooltip.style.maxWidth = hasVideo ? (isMobile ? '90vw' : '400px') : (isMobile ? '85vw' : '280px');
    tooltip.style.zIndex = '9999';
    tooltip.style.display = 'none';
    tooltip.style.pointerEvents = 'auto';
    tooltip.style.boxShadow = '0 10px 25px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.1)';
    tooltip.style.fontFamily = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    tooltip.style.backdropFilter = 'blur(10px)';
    tooltip.style.position = isMobile ? 'fixed' : 'absolute';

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

    // Стрелка (только для десктопа)
    if (!isMobile) {
      const arrow = document.createElement('div');
      arrow.setAttribute('data-popper-arrow', '');
      arrow.style.position = 'absolute';
      arrow.style.width = '10px';
      arrow.style.height = '10px';
      arrow.style.background = '#1e293b';
      arrow.style.transform = 'rotate(45deg)';
      arrow.style.boxShadow = '0 0 0 1px rgba(255, 255, 255, 0.1)';
      tooltip.appendChild(arrow);
    }

    return tooltip;
  }

  function setupMobileTooltipInteractions(target, tooltip, popperInstance) {
    let isOpen = false;

    function toggle(e) {
      e.preventDefault();
      e.stopPropagation();
      
      if (isOpen) {
        tooltip.style.display = 'none';
        isOpen = false;
      } else {
        // Центрируем тултип на мобильных
        tooltip.style.left = '50%';
        tooltip.style.top = '50%';
        tooltip.style.transform = 'translate(-50%, -50%)';
        tooltip.style.display = 'block';
        isOpen = true;
      }
    }

    // Клик для открытия/закрытия
    target.addEventListener('click', toggle);
    target.addEventListener('touchend', toggle);

    // Закрытие при клике вне тултипа
    document.addEventListener('click', (e) => {
      if (isOpen && !tooltip.contains(e.target) && !target.contains(e.target)) {
        tooltip.style.display = 'none';
        isOpen = false;
      }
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

  function setupDesktopTooltipInteractions(target, tooltip, popperInstance) {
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