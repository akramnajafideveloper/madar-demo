const englishWordBoundary = '[\\u0621-\\u063a\\u0641-\\u064a\\u066e-\\u06d3\\u200c]';
const englishMessagePattern = new RegExp(`(?<!${englishWordBoundary})(?:${Object.keys(MADAR_EN).filter(message => message.length > 1).sort((left, right) => right.length - left.length).map(message => message.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?!${englishWordBoundary})`, 'g');

function englishText(value) {
  const source = String(value ?? '');
  const message = source.trim();
  if (Object.hasOwn(MADAR_EN, message)) return source.replace(message, MADAR_EN[message]);
  const patterns = [
    [/^افزودن (.+) به سبد$/, match => `Add ${englishText(match[1])} to cart`],
    [/^حذف (.+) از سبد$/, match => `Remove ${englishText(match[1])} from cart`],
    [/^مشاهده فاکتور (.+)$/, match => `View invoice ${match[1]}`],
    [/^مشاهده (.+)$/, match => `View ${englishText(match[1])}`],
    [/^ویرایش (.+)$/, match => `Edit ${englishText(match[1])}`],
    [/^بزرگ‌نمایی (.+)$/, match => `Enlarge ${englishText(match[1])}`],
    [/^نقش (.+)$/, match => `Role for ${englishText(match[1])}`],
    [/^تصویر (.+)$/, match => `Image: ${match[1]}`],
    [/^(.+) دقیقه مطالعه$/, match => `${englishText(match[1])} min read`],
    [/^(.+) سفارش نمونه$/, match => `${englishText(match[1])} sample orders`],
    [/^(.+) راهکار$/, match => `${englishText(match[1])} solutions`],
    [/^همه سفارش‌ها \((.+)\)$/, match => `All orders (${englishText(match[1])})`],
    [/^درخواست نمونه با شماره (.+) در مرورگر ثبت شد\.$/, match => `Demo request ${match[1]} was saved in this browser.`]
  ];
  for (const [pattern, replacement] of patterns) {
    const match = message.match(pattern);
    if (match) return source.replace(message, replacement(match));
  }
  return source.replace(englishMessagePattern, matched => MADAR_EN[matched]).replace(/[۰-۹]/g, digit => String(digit.charCodeAt(0) - 1776)).replace(/[٠-٩]/g, digit => String(digit.charCodeAt(0) - 1632)).replace(/٬/g, ',').replace(/٫/g, '.').replace(/٪/g, '%').replace(/،/g, ',').replace(/؛/g, ';').replace(/؟/g, '?').replace(/«/g, '“').replace(/»/g, '”');
}

function localizeText(value) {
  return state.language === 'en' ? englishText(value) : String(value ?? '');
}

function localizeDOM(root) {
  if (!root || state.language !== 'en') return;
  function visit(node) {
    if (node.nodeType === 3) { node.nodeValue = englishText(node.nodeValue); return; }
    if (node.nodeType === 1) {
      if (['SCRIPT', 'STYLE', 'CODE'].includes(node.tagName) || node.hasAttribute('data-no-translate')) return;
      if (node.tagName === 'OPTION' && !node.hasAttribute('value')) node.setAttribute('value', node.textContent);
      for (const attribute of ['aria-label', 'title', 'placeholder', 'alt']) {
        if (node.hasAttribute(attribute)) node.setAttribute(attribute, englishText(node.getAttribute(attribute)));
      }
      if ((node.tagName === 'INPUT' && !['password', 'email', 'tel', 'number', 'date', 'datetime-local', 'hidden', 'radio', 'checkbox'].includes(node.type)) || node.tagName === 'TEXTAREA') {
        const original = node.value;
        const localized = englishText(original);
        if (original !== localized) {
          node.dataset.sourceValue = original;
          node.dataset.localizedValue = localized;
          node.value = localized;
        }
        if (node.tagName === 'TEXTAREA') return;
      }
    }
    for (const child of [...node.childNodes]) visit(child);
  }
  visit(root);
}

function localizedFields(form) {
  const fields = Object.fromEntries(new FormData(form).entries());
  for (const control of form.querySelectorAll('[data-source-value]')) {
    if (fields[control.name] === control.dataset.localizedValue) fields[control.name] = control.dataset.sourceValue;
  }
  return fields;
}

function matchesSearch(value, query) {
  const normalized = String(query).trim().toLocaleLowerCase();
  return String(value).toLocaleLowerCase().includes(normalized) || englishText(value).toLocaleLowerCase().includes(normalized);
}
