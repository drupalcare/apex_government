/**
 * @file
 * APEX Government: service-page steps shown as a step-by-step (feature GV2).
 *
 * Follows the GOV.UK step-by-step navigation pattern
 * (https://design-system.service.gov.uk/patterns/step-by-step-navigation/):
 * each step gets a "Step N of M" label, its detail opens and closes from the
 * step's own button, and one "Show all steps" button opens or closes them all.
 *
 * Hook: a bare <ol> (no class) of two or more steps in the main content of a
 * service page. Each <li> starts with the step's title as inline content and
 * may follow it with block content (the detail), as the service pages write
 * it: <li>Apply<p>Fill in the application ...</p></li>. A list that does not
 * read that way is left exactly as it is.
 *
 * Nothing is saved: no localStorage, no cookies. Without JavaScript the page
 * shows the numbered list as written.
 */

(function (Drupal, once) {
  // Elements that end a step's title and start its detail.
  const BLOCK = new Set([
    'ADDRESS',
    'BLOCKQUOTE',
    'DETAILS',
    'DIV',
    'DL',
    'FIGURE',
    'H2',
    'H3',
    'H4',
    'H5',
    'H6',
    'OL',
    'P',
    'PRE',
    'TABLE',
    'UL',
  ]);

  // A title holding one of these cannot be wrapped in a button.
  const INTERACTIVE = 'a, button, input, select, textarea, [tabindex]';

  let listCount = 0;

  /**
   * Splits one step into its title nodes and its detail nodes.
   *
   * @param {HTMLLIElement} item
   *   The step.
   *
   * @return {{title: Node[], detail: Node[]}}
   *   The nodes before the first block element, and the rest.
   */
  function splitStep(item) {
    const title = [];
    const detail = [];
    Array.from(item.childNodes).forEach((node) => {
      if (
        detail.length ||
        (node.nodeType === Node.ELEMENT_NODE && BLOCK.has(node.nodeName))
      ) {
        detail.push(node);
      } else {
        title.push(node);
      }
    });
    return { title, detail };
  }

  /**
   * Opens or closes one step.
   *
   * @param {{button: HTMLButtonElement, panel: HTMLElement, state: HTMLElement}} step
   *   The step's parts.
   * @param {boolean} open
   *   TRUE to open the step.
   */
  function setStep(step, open) {
    step.button.setAttribute('aria-expanded', open ? 'true' : 'false');
    step.panel.classList.toggle('apex-gov-steps__panel--closed', !open);
    step.state.textContent = open ? Drupal.t('Hide') : Drupal.t('Show');
  }

  /**
   * Builds the step-by-step from one list.
   *
   * @param {HTMLOListElement} list
   *   The bare <ol> of steps.
   */
  function buildSteps(list) {
    const items = Array.from(list.children).filter(
      (child) => child.nodeName === 'LI',
    );
    if (items.length < 2 || items.length !== list.children.length) {
      return;
    }
    const parts = items.map(splitStep);
    const readable = parts.every((part) =>
      part.title.some((node) => node.textContent.trim() !== ''),
    );
    if (!readable) {
      return;
    }
    // Show and hide only when every step has detail and a plain-text title,
    // so no step is a button while the next is plain text.
    const toggles = parts.every(
      (part) =>
        part.detail.length &&
        !part.title.some(
          (node) =>
            node.nodeType === Node.ELEMENT_NODE &&
            (node.matches(INTERACTIVE) || node.querySelector(INTERACTIVE)),
        ),
    );

    listCount += 1;
    const total = items.length;
    const steps = [];
    list.classList.add('apex-gov-steps');

    items.forEach((item, index) => {
      const { title, detail } = parts[index];
      item.classList.add('apex-gov-steps__step');

      const label = document.createElement('span');
      label.className = 'apex-gov-steps__label';
      label.textContent = Drupal.t('Step @number of @total', {
        '@number': index + 1,
        '@total': total,
      });

      const titleText = document.createElement('span');
      titleText.className = 'apex-gov-steps__title';
      title.forEach((node) => titleText.appendChild(node));

      const header = document.createElement(toggles ? 'button' : 'div');
      header.className = 'apex-gov-steps__header';
      header.append(label, titleText);
      item.prepend(header);

      if (!toggles) {
        return;
      }

      const panel = document.createElement('div');
      panel.className = 'apex-gov-steps__panel';
      panel.id = `apex-gov-steps-${listCount}-${index + 1}`;
      detail.forEach((node) => panel.appendChild(node));
      item.append(panel);

      // The visible Show / Hide word; screen readers hear aria-expanded.
      const state = document.createElement('span');
      state.className = 'apex-gov-steps__state';
      state.setAttribute('aria-hidden', 'true');
      header.append(state);
      header.type = 'button';
      header.setAttribute('aria-controls', panel.id);

      const step = { button: header, panel, state };
      setStep(step, false);
      steps.push(step);
    });

    if (!toggles) {
      return;
    }

    const all = document.createElement('button');
    all.type = 'button';
    all.className = 'apex-gov-steps__all';
    all.setAttribute(
      'aria-controls',
      steps.map((step) => step.panel.id).join(' '),
    );

    const syncAll = () => {
      const allOpen = steps.every(
        (step) => step.button.getAttribute('aria-expanded') === 'true',
      );
      all.setAttribute('aria-expanded', allOpen ? 'true' : 'false');
      all.textContent = allOpen
        ? Drupal.t('Hide all steps')
        : Drupal.t('Show all steps');
    };

    steps.forEach((step) => {
      step.button.addEventListener('click', () => {
        setStep(step, step.button.getAttribute('aria-expanded') !== 'true');
        syncAll();
      });
    });

    all.addEventListener('click', () => {
      const open = all.getAttribute('aria-expanded') !== 'true';
      steps.forEach((step) => setStep(step, open));
      syncAll();
    });

    syncAll();
    list.before(all);
  }

  /**
   * Turns the steps on a service page into a step-by-step.
   *
   * @type {Drupal~behavior}
   *
   * @prop {Drupal~behaviorAttach} attach
   *   Builds each bare step list once.
   */
  Drupal.behaviors.apexGovernmentStepTracker = {
    attach(context) {
      once(
        'apex-gov-step-tracker',
        'body.page-node-type-apex-service main#main-middle ol:not([class])',
        context,
      )
        // Skip a list nested inside another step list's item.
        .filter((list) => !list.parentElement.closest('ol li'))
        .forEach(buildSteps);
    },
  };
})(Drupal, once);
