import { isRedactedField } from './element-utils';

export interface SiblingElement {
  tag: string;
  role: string | null;
  name: string | null;
  value: string | null;
}

export interface DOMContext {
  page: { title: string; path: string };
  container: { tag: string; role: string | null; label: string | null } | null;
  heading: string | null;
  siblings: SiblingElement[];
  target: { tag: string; role: string | null; name: string | null; value: string | null; action: string };
}

const SEMANTIC_CONTAINERS = new Set([
  'form',
  'nav',
  'dialog',
  'section',
  'main',
  'aside',
  'header',
  'footer',
  'article',
]);

const INTERACTIVE_SELECTOR =
  'a[href], button, input:not([type="hidden"]), select, textarea, [role="button"], [role="link"], [role="tab"], [role="menuitem"], [role="checkbox"], [role="radio"], [tabindex]:not([tabindex="-1"])';

const MAX_WALK_UP = 3;
const MAX_SIBLINGS = 10;

const INTERNAL_ID_PATTERNS = [
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i, // UUID
  /^:?r[0-9a-z]+:?$/i, // React useId (:r0:, :r1a:)
  /^(?:radix|headlessui|mui|rc_select|ember|ng-c|vue|downshift|react-select)[-_:.]/i,
  /^(?=.*\d)[0-9a-f]{8,}$/i, // Long hex hash with digits
  /^[a-z]{1,3}[-_]\d{4,}$/i, // Short prefix + long numeric id
];

export function isInternalIdentifier(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed || trimmed.includes(' ')) return false;
  return INTERNAL_ID_PATTERNS.some((pattern) => pattern.test(trimmed));
}

function sanitizeLabel(value: string | null): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed || isInternalIdentifier(trimmed)) return null;
  return trimmed;
}

function textOf(el: Element | null): string | null {
  return el?.textContent?.trim() || null;
}

function attr(el: Element, name: string): string | null {
  return el.getAttribute(name) || null;
}

function resolveAriaLabelledBy(el: Element): string | null {
  const ids = attr(el, 'aria-labelledby');
  if (!ids) return null;
  return (
    ids
      .split(/\s+/)
      .map((id) => textOf(document.getElementById(id)))
      .filter(Boolean)
      .join(' ') || null
  );
}

function getLabelForInput(el: Element): string | null {
  const id = el.id;
  if (id) {
    const label = textOf(document.querySelector(`label[for="${CSS.escape(id)}"]`));
    if (label) return label;
  }
  const parentLabel = el.closest('label');
  if (!parentLabel) return null;
  const clone = parentLabel.cloneNode(true) as HTMLElement;
  for (const c of clone.querySelectorAll('input, select, textarea')) c.remove();
  return textOf(clone);
}

function getAccessibleName(el: Element): string | null {
  return (
    sanitizeLabel(attr(el, 'aria-label')) ??
    sanitizeLabel(resolveAriaLabelledBy(el)) ??
    sanitizeLabel(
      el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement
        ? getLabelForInput(el)
        : null,
    ) ??
    sanitizeLabel((el.textContent?.trim()?.length ?? 0) <= 80 ? el.textContent?.trim() || null : null) ??
    sanitizeLabel(attr(el, 'title')) ??
    sanitizeLabel(attr(el, 'placeholder'))
  );
}

function getElementValue(el: Element, includeTypedValue = true): string | null {
  if (el instanceof HTMLInputElement && (el.type === 'checkbox' || el.type === 'radio'))
    return el.checked ? 'checked' : 'unchecked';
  if (el instanceof HTMLInputElement && el.type === 'password') return '***';
  if (isRedactedField(el)) return '***';
  if (el instanceof HTMLInputElement && el.value) return includeTypedValue ? `value=${el.value.slice(0, 50)}` : '***';
  if (el instanceof HTMLTextAreaElement && el.value)
    return includeTypedValue ? `value=${el.value.slice(0, 50)}` : '***';
  if (el instanceof HTMLSelectElement && el.selectedOptions.length)
    return `selected=${el.selectedOptions[0].text.slice(0, 50)}`;
  if (attr(el, 'aria-checked')) return attr(el, 'aria-checked') === 'true' ? 'checked' : 'unchecked';
  if (attr(el, 'aria-selected') === 'true') return 'selected';
  if (attr(el, 'aria-current')) return 'current';
  return null;
}

function getContainerLabel(el: Element): string | null {
  return (
    sanitizeLabel(attr(el, 'aria-label')) ??
    sanitizeLabel(textOf(el.querySelector(':scope > legend, :scope > caption'))) ??
    sanitizeLabel(resolveAriaLabelledBy(el))
  );
}

function parentOrHost(el: Element): Element | null {
  if (el.parentElement) return el.parentElement;
  const root = el.getRootNode?.();
  if (typeof ShadowRoot !== 'undefined' && root instanceof ShadowRoot && root.host) {
    return root.host;
  }
  return null;
}

function findContainer(el: Element): { tag: string; role: string | null; label: string | null } | null {
  let current: Element | null = parentOrHost(el);
  for (
    let depth = 0;
    current && current !== document.body && depth < MAX_WALK_UP;
    depth++, current = parentOrHost(current)
  ) {
    const tag = current.tagName.toLowerCase();
    const role = attr(current, 'role');
    if (SEMANTIC_CONTAINERS.has(tag) || role) {
      return { tag, role, label: getContainerLabel(current) };
    }
  }
  return null;
}

function findNearestHeading(el: Element): string | null {
  let current: Element | null = parentOrHost(el);
  for (let depth = 0; current && current !== document.body && depth < 5; depth++, current = parentOrHost(current)) {
    const text = textOf(current.querySelector('h1, h2, h3, h4, h5, h6, [role="heading"]'));
    if (text) return text.slice(0, 100);
  }

  let closest: Element | null = null;
  try {
    for (const h of document.querySelectorAll('h1, h2, h3, h4, h5, h6, [role="heading"]')) {
      if (el.compareDocumentPosition(h) & Node.DOCUMENT_POSITION_PRECEDING) closest = h;
      else break;
    }
  } catch {
    // ignore
  }
  return closest ? (textOf(closest)?.slice(0, 100) ?? null) : null;
}

function collectSiblings(el: Element, container: Element | null, includeTypedValue = true): SiblingElement[] {
  const parent = container ?? el.parentElement;
  if (!parent) return [];

  const result: SiblingElement[] = [];
  for (const sib of parent.querySelectorAll(INTERACTIVE_SELECTOR)) {
    if (result.length >= MAX_SIBLINGS) break;
    if (sib.closest('[data-mimik-ignore]')) continue;
    result.push({
      tag: sib.tagName.toLowerCase(),
      role: attr(sib, 'role'),
      name: getAccessibleName(sib),
      value: getElementValue(sib, includeTypedValue),
    });
  }
  return result;
}

export function extractDOMContext(
  el: HTMLElement,
  action: string,
  options: { includeTypedValue?: boolean } = {},
): DOMContext {
  const includeTypedValue = options.includeTypedValue ?? true;
  const container = findContainer(el);
  const containerEl = container
    ? el.closest(`${container.tag}${container.role ? `[role="${container.role}"]` : ''}`)
    : null;

  return {
    page: { title: document.title, path: location.pathname },
    container,
    heading: findNearestHeading(el),
    siblings: collectSiblings(el, containerEl, includeTypedValue),
    target: {
      tag: el.tagName.toLowerCase(),
      role: attr(el, 'role'),
      name: getAccessibleName(el),
      value: getElementValue(el, includeTypedValue),
      action,
    },
  };
}

export function serializeDOMContext(ctx: DOMContext): string {
  const lines: string[] = [];

  lines.push(`Page: "${ctx.page.title}" ${ctx.page.path}`);

  if (ctx.container) {
    const role = ctx.container.role ? ` [role=${ctx.container.role}]` : '';
    const label = ctx.container.label ? ` "${ctx.container.label}"` : '';
    lines.push(`Container: ${ctx.container.tag}${role}${label}`);
  }

  lines.push(`Heading: ${ctx.heading ? `"${ctx.heading}"` : 'none'}`);

  if (ctx.siblings.length > 0) {
    lines.push(
      `Siblings: ${ctx.siblings
        .map((s) => {
          const name = s.name ? ` "${s.name}"` : '';
          const val = s.value ? ` [${s.value}]` : '';
          return `${s.tag}${name}${val}`;
        })
        .join(', ')}`,
    );
  }

  const { tag, name, value, action } = ctx.target;
  lines.push(`→ Target: ${tag}${name ? ` "${name}"` : ''}${value ? ` [${value}]` : ''} (${action})`);

  return lines.join('\n');
}
