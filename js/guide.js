/* Interactive Guide page — How ICMS works */
let guideStep = 1;
let guideLastRole = null;
const guideOpen = new Set();
const guideSubOpen = new Set(['s2-bulk', 's2-nonbulk', 's2-approval']);
const guideReviewOpen = new Set();

function guideStateKey() {
  return 'icms.guide.v1.' + (typeof ROLE !== 'undefined' ? ROLE : 'default');
}

function guideLoadState() {
  const def = { completed: false, unlocked: 1, viewed: [] };
  try {
    const raw = localStorage.getItem(guideStateKey());
    if (!raw) return def;
    const parsed = JSON.parse(raw);
    return {
      completed: !!parsed.completed,
      unlocked: Math.min(GUIDE_STEPS.length, Math.max(1, parseInt(parsed.unlocked, 10) || 1)),
      viewed: Array.isArray(parsed.viewed) ? parsed.viewed : []
    };
  } catch (e) {
    return def;
  }
}

function guideSaveState(st) {
  try {
    localStorage.setItem(guideStateKey(), JSON.stringify(st));
  } catch (e) { }
}

function guideSyncRole() {
  const curRole = typeof ROLE !== 'undefined' ? ROLE : 'default';
  const st = guideLoadState();
  if (guideLastRole !== curRole) {
    guideLastRole = curRole;
    guideOpen.clear();
    guideStep = st.completed ? 1 : st.unlocked;
  } else if (!st.completed && guideStep > st.unlocked) {
    guideStep = st.unlocked;
  }
  return st;
}

function guideTaskHasVideo(task) {
  return !!(task && task.body && task.body.indexOf('<video') !== -1);
}

function guideStepProgress(n, st) {
  const step = GUIDE_STEPS.find(s => s.n === n);
  if (!step) return { done: 0, total: 0 };
  const total = step.tasks.length;
  const done = step.tasks.filter(t => st.viewed.includes(t.id)).length;
  return { done, total };
}

function guideIsStepDone(n, st) {
  const p = guideStepProgress(n, st);
  return p.total > 0 && p.done >= p.total;
}

function guideBadge(fam, text, dot) {
  return '<span class="badge b-' + fam + '">' + (dot ? '<span class="d"></span>' : '') + esc(text) + '</span>';
}

function guideList(items) {
  return '<ol class="guide-ol">' + items.map((t, i) => '<li><span class="guide-num">' + (i + 1) + '</span><div class="guide-li-txt">' + t + '</div></li>').join('') + '</ol>';
}

function guideCallout(html) {
  return '<div class="guide-callout">' + ic('bulb', 16) + '<div>' + html + '</div></div>';
}

function guideVideo(src, label) {
  return '<div class="guide-vid-wrap"><video class="guide-vid" controls preload="metadata" playsinline aria-label="' + esc(label || 'Guide video') + '">' +
    '<source src="' + esc(src) + '" type="video/mp4">' +
    '</video></div>';
}

function guideStep2TypeBody() {
  const subs = [
    {
      id: 's2-bulk',
      tag: '1-series',
      title: 'Bulk request',
      body: '<p class="guide-p">Only for 1-series. Use <b>Bulk request</b> to reserve Item Codes when you don\'t have the item details yet.</p>' +
        guideList([
          'Turn on <b>Bulk request</b>.',
          'Under <b>Sellable classification</b>, pick Sellable or Non-sellable. This decides who checks your item. Sellable: Options &amp; Accessories, Spareparts, Non-Sellable: Raw materials.',
          'Under <b>Offline approval screenshot</b>, click <b>Attach screenshot</b> and add proof of the offline approval (up to 10 images).',
          'Click <b>Reserve a range</b>, enter the <b>Quantity</b>, then click <b>Reserve</b>.',
          'Click <b>Submit request</b>. The Bulk Request PIC will re-validate it, and editors will fill in each item\'s details later.'
        ])
    },
    {
      id: 's2-nonbulk',
      tag: '1-series',
      title: 'Non-Bulk request',
      body: '<p class="guide-p">Use Non-Bulk request when you already know the item details. You can add more than 1 item line.</p>' +
        guideList([
          'Leave <b>Bulk request</b> off.',
          'Under <b>Sellable classification</b>, pick Sellable or Non-sellable. This decides who checks your item. Sellable: Options &amp; Accessories, Spareparts, Non-Sellable: Raw materials.',
          'Under <b>Item lines</b>, click the add button.',
          'Fill in the fields. Click <b>See Reference</b> on a field to see what to enter.',
          'Fill in all mandatory fields (and any other details you have), then click <b>Add Line</b>.'
        ])
    },
    {
      id: 's2-approval',
      tag: '2-series',
      title: 'Request with approval',
      body: guideList([
        '2-series needs approval. Pick your approver (PM) and set a <b>Due date</b>. Antonitte Nolasco is set as the default final approver.',
        'Under <b>Item lines</b>, click the add button.',
        'Fill in the fields. Click <b>See Reference</b> on a field to see what to enter.',
        'Fill in all mandatory fields (and any other details you have), then click <b>Add Line</b>.'
      ])
    }
  ];

  return '<ul class="guide-bullets">' +
    '<li><b>1-series:</b> Raw Materials, Semi FG, OEM/Trading Accessories, and Software/Firmware. The old 5-series is now part of 1-series.</li>' +
    '<li><b>2-series:</b> Finished Goods, OEM/Trading Equipment, and Consumables.</li>' +
    '</ul>' +
    '<div class="guide-tbl-wrap"><table class="guide-tbl"><thead><tr><th>SERIES</th><th>APPROVAL REQUIRED</th><th>RESULT</th></tr></thead><tbody>' +
    '<tr><td><span class="p3-flag owner">1-series (single)</span></td><td>None, auto-approved</td><td>Item Code generated immediately</td></tr>' +
    '<tr><td><span class="p3-flag owner">1-series (bulk)</span></td><td>System admin review</td><td>Item Code generated once approved</td></tr>' +
    '<tr><td><span class="p3-flag owner">2-series</span></td><td>Product manager review, then system admin review</td><td>Item Code generated once both approve</td></tr>' +
    '</tbody></table></div>' +
    '<div class="guide-sub-hd">Pick your request type</div>' +
    '<div class="guide-subs">' + subs.map(s => {
      const on = guideSubOpen.has(s.id);
      return '<div class="guide-sub' + (on ? ' open' : '') + '" data-gsub="' + s.id + '">' +
        '<button type="button" class="guide-sub-btn" aria-expanded="' + on + '" onclick="toggleGuideSub(\'' + s.id + '\')">' +
        '<span class="p3-flag owner">' + esc(s.tag) + '</span>' +
        '<span class="guide-sub-t">' + esc(s.title) + '</span>' +
        '<span class="guide-chev">' + ic('chev', 15) + '</span>' +
        '</button>' +
        '<div class="guide-collapse' + (on ? ' open' : '') + '"><div class="guide-collapse-in"><div class="guide-sub-body">' + s.body + '</div></div></div>' +
        '</div>';
    }).join('') + '</div>';
}

const GUIDE_STEPS = [
  {
    n: 1,
    badge: '1',
    short: 'Check Item Code Summary',
    sub: 'Make sure the item has no code yet',
    title: 'Step 1: Check the Item Code Summary',
    desc: '',
    tasks: [
      {
        id: 's1-check',
        icon: 'search',
        title: 'Check if the item already has a code',
        count: '4 steps',
        body: guideList([
          'Open <b>Item Code Summary</b> from the sidebar.',
          'Search by item code, description, or any item detail.',
          'To narrow the list, click the filter button, pick a <b>Type</b> or <b>Site</b>, then click <b>Apply</b>.',
          'If the item exists, reuse its code. If not, click <b>New Request</b>.'
        ]) + guideVideo('assets/videos/guide/1-check-the-item-already-has-a-code.mp4', 'Check if the item already has a code')
      },
      {
        id: 's1-bom',
        icon: 'users',
        title: 'Double-check the BC list with the BOM team (if needed)',
        count: '1 step',
        body: '<p class="guide-p">Contact the BOM team to cross-check in BC and avoid duplicate item codes for the same item.</p>'
      }
    ]
  },
  {
    n: 2,
    badge: '2',
    short: 'Submit New Request',
    sub: 'Raise an item code request',
    title: 'Step 2: Submit New Request',
    desc: '',
    tasks: [
      {
        id: 's2-site',
        icon: 'mappin',
        title: 'Choose Site',
        count: '1 step',
        body: '<p class="guide-p">Under <b>Site</b>, pick the site the item is for.</p>' +
          guideVideo('assets/videos/guide/2-submit-new-request-choose-site.mp4', 'Choose Site')
      },
      {
        id: 's2-type',
        icon: 'layers',
        title: 'Choose Type (series) and fill in the item line details',
        count: '3 request types',
        bodyHTML: guideStep2TypeBody
      },
      {
        id: 's2-submit',
        icon: 'send',
        title: 'Repeat for each item, then click Submit request',
        count: '1 step',
        body: '<p class="guide-p">Add a line for each item, then click <b>Submit request</b>.</p>' +
          guideVideo('assets/videos/guide/2-save-as-draft.mp4', 'Repeat for each item, then click Submit request') +
          guideCallout('Once you\'ve chosen a type and added a line, your request saves itself as a draft. Look for <b>Draft saved</b> at the bottom of the form, and finish it later from <b>My Requests</b>.')
      }
    ]
  },
  {
    n: 3,
    badge: '3',
    short: 'Monitor My Request',
    sub: 'Track status and activity',
    title: 'Step 3: Monitor My Request',
    desc: 'Use the My request page to track your requests and all their activity.',
    tasks: [
      {
        id: 's3-table',
        icon: 'table',
        title: 'My request table',
        count: '5 statuses',
        body: '<ul class="guide-bullets"><li>See the status and a quick summary of each request.</li></ul>' +
          '<div class="guide-tbl-wrap"><table class="guide-tbl"><thead><tr><th>STATUS</th><th>DESCRIPTION</th></tr></thead><tbody>' +
          '<tr><td>' + guideBadge('pending', 'Draft', false) + '</td><td>Not yet submitted</td></tr>' +
          '<tr><td>' + guideBadge('revision', 'Pending Approval', true) + '</td><td>Waiting for PM or final approver to approve</td></tr>' +
          '<tr><td>' + guideBadge('rejected', 'Revision Required', true) + '</td><td>The request needs to be updated/revised</td></tr>' +
          '<tr><td>' + guideBadge('issued', 'Item Code Generated', true) + '</td><td>A new Item code has been generated for each item</td></tr>' +
          '<tr><td>' + guideBadge('approved', 'Create in BC', true) + '</td><td>BOM team has updated the item code in Business Central (BC)</td></tr>' +
          '</tbody></table></div>' +
          guideVideo('assets/videos/guide/3-monitor-my-request-my-request-table.mp4', 'My request table')
      },
      {
        id: 's3-detail',
        icon: 'eye',
        title: 'View for detail',
        count: '4 steps',
        body: guideList([
          'Click the view button.',
          'Check all the details you requested.',
          'Item lines appear in the item detail section. Auto-approved items show on the item card right away; others show after approval.',
          '<b>Activity logs</b> record all actions on the request, e.g. edit item, revise, comment.'
        ]) + guideVideo('assets/videos/guide/3-monitor-my-request-view-for-detail.mp4', 'View for detail')
      },
      {
        id: 's3-comments',
        icon: 'mail',
        title: 'Discuss a request with comments and mentions',
        count: '4 steps',
        body: guideList([
          'Open the request and scroll to <b>Comments</b>.',
          'Write your message. Type <b>@</b> to tag someone on the request, or pick <b>Everyone</b> to notify everyone.',
          'To attach images, PDF, Word, or Excel files (up to 10), click the paperclip, or drag and drop or paste them in.',
          'Click <b>Add Comment</b>. To reply in a thread, click <b>Reply</b> under the comment.'
        ]) + guideVideo('assets/videos/guide/3-monitor-my-request-discuss-comment.mp4', 'Discuss a request with comments and mentions')
      },
      {
        id: 's3-edit',
        icon: 'pencil',
        title: 'Edit line after code generated',
        count: '2 steps',
        body: guideList([
          'Open the request with status <b>Item Code Generated</b> and click <b>Edit</b> on the item line.',
          'Update the item details as needed and save your changes.'
        ]) + guideVideo('assets/videos/guide/3-monitor-my-request-edit-line-after-code-generated.mp4', 'Edit line after code generated')
      },
      {
        id: 's3-revise',
        icon: 'refresh',
        title: 'Fix and resubmit a returned request',
        count: '5 steps',
        body: guideList([
          'Open the returned request (status = <b>Revision Required</b>).',
          'Read the approver\'s reason in the <b>Returned for revision</b> box.',
          'Fix the lines: <b>Revise</b> edits a line, <b>Add item</b> adds one, and the bin icon removes one. Changes save automatically.',
          'To send it to a different approver, click <b>Change</b> next to Step 1, pick the <b>New approver</b>, give a <b>Reason</b>, and click <b>Confirm change</b>.',
          'Click <b>Resubmit for Approval</b>. Approval starts again at Step 1.'
        ]) + guideVideo('assets/videos/guide/3-monitor-my-request-fix-and-resubmit.mp4', 'Fix and resubmit a returned request')
      },
      {
        id: 's3-copy',
        icon: 'copy',
        title: 'Copy a past request',
        count: '2 steps',
        body: guideList([
          'To reuse a request, click its copy icon (<b>Duplicate as a new draft</b>) and confirm with <b>Duplicate</b>.',
          'Open the new draft with <b>Edit</b>, adjust it, and submit. Item codes and approvals are not copied.'
        ]) + guideVideo('assets/videos/guide/3-monitor-my-request-copy-a-past-request.mp4', 'Copy a past request')
      }
    ]
  },
  {
    n: 4,
    badge: '+',
    short: 'Additional',
    sub: 'Check notifications for updates',
    title: 'Additional: Notifications & Updates',
    desc: 'Stay on top of request approvals, comments, and Business Central updates.',
    tasks: [
      {
        id: 's4-notif',
        icon: 'bell',
        title: 'Check notifications for updates',
        count: '3 steps',
        body: guideList([
          'Click the bell icon in the top bar or open <b>Notifications</b> from the sidebar.',
          'Review alerts for approvals, returned requests, comments/mentions, and generated item codes.',
          'Click any notification to jump directly to the related request.'
        ]) + guideVideo('assets/videos/guide/additional-check-notif.mp4', 'Check notifications for updates')
      }
    ]
  }
];

const GUIDE_REVIEW = [
  {
    id: 'rev-bc',
    icon: 'checkc',
    title: 'Create the items in Business Central',
    sub: 'The last step: ICMS creates the items in Business Central for you.',
    count: '3 steps',
    body: guideList([
      'In <b>Request Queue</b>, click <b>Create in BC</b> on a request showing ' + guideBadge('issued', 'Item Code Generated', true) + '.',
      'On the request, click <b>Create in BC</b>, check the items in the window that opens, then click <b>Create in BC</b> again. ICMS checks every value against Business Central first, then creates the items.',
      'If an item can\'t be created, open it to see what to fix, correct the line, and click <b>Retry</b>. Once every item is created, the status changes to ' + guideBadge('approved', 'Created in BC', true) + ', and ICMS notifies the requestor and site manager.'
    ]) + guideCallout('An item that fails the checks is never written to Business Central, and items already created are skipped, so retrying is safe. The button shows only for the person set up as Input in BC for that series and site.')
  },
  {
    id: 'rev-arch',
    icon: 'archive',
    title: 'Archive or restore a request',
    sub: 'Take a request out of the active queue without deleting it, or put it back.',
    count: '3 steps',
    body: guideList([
      'In <b>Request Queue</b>, click the archive icon on the request\'s row.',
      'Check the details and click <b>Archive request</b>.',
      'To bring it back, open <b>Archive</b>, click the restore icon and confirm with <b>Restore to queue</b>. It resumes exactly where it left off.'
    ]) + guideCallout('You can\'t approve, return, edit or issue an archived request until you restore it. You can\'t archive a draft.')
  }
];

function guideEnsureFirstOpen(cur, st) {
  if (!cur || !cur.tasks || !cur.tasks.length) return;
  if (st && !st.completed) {
    const anyOpen = cur.tasks.some(t => guideOpen.has(t.id));
    if (!anyOpen) {
      const nextTodo = cur.tasks.find(t => !st.viewed.includes(t.id)) || cur.tasks[0];
      guideOpen.add(nextTodo.id);
      if (!guideTaskHasVideo(nextTodo) && !st.viewed.includes(nextTodo.id)) {
        st.viewed.push(nextTodo.id);
        guideSaveState(st);
      }
    }
  }
}

function guideAccHTML(item, isOpen, fnName, st, idx) {
  let content = item.bodyHTML ? item.bodyHTML() : item.body;
  let statusBadge = '';
  const hasVid = guideTaskHasVideo(item);
  const titleText = typeof idx === 'number' ? (idx + 1) + '. ' + item.title : item.title;
  if (fnName === 'toggleGuideTask' && st && !st.completed) {
    const isDone = st.viewed.includes(item.id);
    if (isDone) {
      statusBadge = '<span class="badge b-approved guide-task-badge">' + ic('check', 11) + '<span>Done</span></span>';
    } else if (hasVid) {
      statusBadge = '<span class="badge b-pending guide-task-badge"><span>Watch video</span></span>';
    } else {
      statusBadge = '<span class="badge b-pending guide-task-badge"><span>Unread</span></span>';
    }
    if (hasVid) {
      content += '<div class="guide-vid-note' + (isDone ? ' done' : '') + '" data-gvid-note="' + item.id + '">' +
        ic(isDone ? 'check' : 'clock', 13) +
        '<span>' + (isDone ? 'Video watched — task completed' : 'Watch the video to the end to complete this task') + '</span>' +
        '</div>';
    }
  }
  return '<div class="guide-acc' + (isOpen ? ' open' : '') + '" data-gacc="' + item.id + '">' +
    '<button type="button" class="guide-acc-btn" aria-expanded="' + isOpen + '" onclick="' + fnName + '(\'' + item.id + '\')">' +
    '<span class="guide-acc-ic">' + ic(item.icon, 16) + '</span>' +
    '<span class="guide-acc-meta"><span class="guide-acc-t">' + esc(titleText) + '</span>' +
    (item.sub ? '<span class="guide-acc-sub">' + esc(item.sub) + '</span>' : '') +
    '</span>' +
    '<span class="guide-acc-right">' + statusBadge + '<span class="guide-acc-cnt">' + esc(item.count) + '</span><span class="guide-chev">' + ic('chev', 15) + '</span></span>' +
    '</button>' +
    '<div class="guide-collapse' + (isOpen ? ' open' : '') + '"><div class="guide-collapse-in"><div class="guide-acc-body">' + content + '</div></div></div>' +
    '</div>';
}

function guideMainInnerHTML(cur, st) {
  guideEnsureFirstOpen(cur, st);
  const allOpen = cur.tasks.every(t => guideOpen.has(t.id));
  const prevStep = GUIDE_STEPS.find(s => s.n === cur.n - 1);
  const nextStep = GUIDE_STEPS.find(s => s.n === cur.n + 1);
  const prog = guideStepProgress(cur.n, st);
  const stepDone = st.completed || prog.done >= prog.total;

  const onboardBar = !st.completed
    ? '<div class="guide-onboard-bar">' +
      '<div class="guide-onboard-txt">' + ic('info', 15) + '<span>Watch each video to the end to unlock the next step. Text notes are marked done automatically when opened.</span></div>' +
      '<span class="badge no-dot ' + (stepDone ? 'b-approved' : 'b-issued') + '" id="guideStepCount">' + prog.done + ' / ' + prog.total + ' done</span>' +
      '</div>'
    : '';

  let rightFoot = '';
  if (nextStep) {
    const hint = !stepDone
      ? '<span class="guide-foot-hint" id="guideFootHint">' + (prog.total - prog.done) + ' task' + (prog.total - prog.done > 1 ? 's' : '') + ' remaining in this step</span>'
      : '';
    rightFoot = '<div class="guide-foot-right">' + hint +
      '<button type="button" class="btn btn-md btn-primary" id="guideNextBtn"' + (!stepDone ? ' disabled' : '') + ' onclick="guideNextStep(' + nextStep.n + ')">Next: ' + (nextStep.n === 4 ? esc(nextStep.short) : 'Step ' + nextStep.n) + ' ' + ic('cright', 14) + '</button>' +
      '</div>';
  } else if (!st.completed) {
    const hint = !stepDone
      ? '<span class="guide-foot-hint" id="guideFootHint">Watch the video above to finish</span>'
      : '';
    rightFoot = '<div class="guide-foot-right">' + hint +
      '<button type="button" class="btn btn-md btn-primary" id="guideFinishBtn"' + (!stepDone ? ' disabled' : '') + ' onclick="completeGuide()">' + ic('check', 14) + ' Complete Guide</button>' +
      '</div>';
  } else {
    rightFoot = '<div class="guide-foot-right"><span class="badge b-approved"><span class="d"></span>Guide completed</span></div>';
  }

  return '<div class="guide-main-hd">' +
    '<div><div class="guide-main-title-row"><span class="badge b-issued no-dot">Step ' + cur.n + ' of ' + GUIDE_STEPS.length + '</span><h3>' + esc(cur.title) + '</h3></div>' + (cur.desc ? '<p>' + esc(cur.desc) + '</p>' : '') + '</div>' +
    '<button type="button" class="btn btn-sm" id="guideExpandAll" onclick="toggleGuideExpandAll()">' +
    ic(allOpen ? 'shrink' : 'expand', 14) + '<span>' + (allOpen ? 'Collapse all' : 'Expand all') + '</span></button>' +
    '</div>' +
    onboardBar +
    '<div class="guide-acc-list">' +
    cur.tasks.map((t, idx) => guideAccHTML(t, guideOpen.has(t.id), 'toggleGuideTask', st, idx)).join('') +
    '</div>' +
    '<div class="guide-foot">' +
    (prevStep ? '<button type="button" class="btn btn-md" onclick="setGuideStep(' + prevStep.n + ')">' + ic('cleft', 14) + ' Step ' + prevStep.n + ': ' + esc(prevStep.short) + '</button>' : '<span></span>') +
    rightFoot +
    '</div>';
}

function renderGuide() {
  const st = guideSyncRole();
  const cur = GUIDE_STEPS.find(s => s.n === guideStep) || GUIDE_STEPS[0];
  const pct = Math.round((cur.n / GUIDE_STEPS.length) * 100);

  setView(
    '<div class="guide-wrap">' +
    '<section class="guide-card guide-hero">' +
    '<div class="guide-hero-top">' +
    '<span class="guide-hero-ic">' + ic('book', 18) + '</span>' +
    '<div class="guide-hero-txt"><h2>How ICMS works</h2><p>Follow the item code process from start to end. Pick a step to see its tasks, then open any task for the details.</p></div>' +
    '<div class="guide-hero-actions">' +
    (st.completed ? '<button type="button" class="btn btn-sm" onclick="resetGuideProgress()">' + ic('refresh', 13) + '<span>Replay guide</span></button>' : '') +
    '<span class="badge b-issued no-dot guide-prog-pill" id="guideProgPill">Step ' + cur.n + ' of ' + GUIDE_STEPS.length + '</span>' +
    '</div>' +
    '</div>' +
    '<div class="guide-proc-row">' +
      '<div class="guide-proc-lbl">' + ic('route', 14) + '<span>Item code process</span></div>' +
      '<div class="guide-prog-track" aria-hidden="true"><div class="guide-prog-fill" id="guideProgFill" style="width:' + pct + '%"></div></div>' +
    '</div>' +
    '<div class="guide-steps" role="tablist" aria-label="Item code process steps">' +
    GUIDE_STEPS.map(s => {
      const locked = !st.completed && s.n > st.unlocked;
      const done = st.completed ? s.n < cur.n : (s.n < cur.n || (s.n <= st.unlocked && guideIsStepDone(s.n, st) && s.n !== cur.n));
      const numHtml = locked ? ic('lock', 13) : (done ? ic('check', 13) : esc(s.badge));
      const tagText = s.n === cur.n ? 'Current' : (done ? 'Done' : (locked ? 'Locked' : ''));
      return '<button type="button" role="tab" data-gstep="' + s.n + '" aria-selected="' + (s.n === cur.n) + '"' +
        (locked ? ' aria-disabled="true" title="Complete Step ' + st.unlocked + ' first"' : '') +
        ' class="guide-step-btn' + (s.n === cur.n ? ' on' : '') + (done ? ' done' : '') + (locked ? ' locked' : '') + '" onclick="setGuideStep(' + s.n + ')">' +
        '<span class="guide-step-num">' + numHtml + '</span>' +
        '<span class="guide-step-txt"><span class="guide-step-top"><b>' + esc(s.short) + '</b>' + (tagText ? '<span class="guide-step-tag">' + tagText + '</span>' : '') + '</span><span>' + esc(s.sub) + '</span></span>' +
        '</button>';
    }).join('') +
    '</div>' +
    '</section>' +

    '<section class="guide-card guide-main" id="guideMainCard" role="tabpanel">' +
    guideMainInnerHTML(cur, st) +
    '</section>' +

    '<section class="guide-card guide-review">' +
    '<div class="guide-review-hd"><span>OPTIONAL REFERENCE · FOR REVIEWERS &amp; BC ADMINS</span><span class="guide-review-sub">Only needed if you approve requests, create items in Business Central, or archive requests. Not required to complete this guide.</span></div>' +
    '<div class="guide-acc-list">' +
    GUIDE_REVIEW.map(r => guideAccHTML(r, guideReviewOpen.has(r.id), 'toggleGuideReview', st)).join('') +
    '</div>' +
    '</section>' +
    '</div>'
  );
  guideBindVideos();
}

function guideBindVideos() {
  document.querySelectorAll('#guideMainCard .guide-acc[data-gacc] video').forEach(v => {
    if (v.dataset.gbound) return;
    v.dataset.gbound = '1';
    v.addEventListener('ended', () => {
      const acc = v.closest('.guide-acc[data-gacc]');
      if (acc && acc.dataset.gacc) {
        guideMarkViewed([acc.dataset.gacc]);
      }
    });
  });
}

function guideScrollToEl(el) {
  if (!el) return;
  const container = document.querySelector('.content');
  if (!container) return;
  const cRect = container.getBoundingClientRect();
  const eRect = el.getBoundingClientRect();
  const padTop = 16;
  const padBot = 24;
  const availH = cRect.height - padTop - padBot;
  let delta = 0;
  if (eRect.height >= availH) {
    delta = eRect.top - (cRect.top + padTop);
  } else if (eRect.bottom > cRect.bottom - padBot) {
    delta = eRect.bottom - (cRect.bottom - padBot);
  } else if (eRect.top < cRect.top + padTop) {
    delta = eRect.top - (cRect.top + padTop);
  }
  if (Math.abs(delta) > 4) {
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    container.scrollTo({
      top: Math.max(0, container.scrollTop + delta),
      behavior: reduce ? 'auto' : 'smooth'
    });
  }
}

function guideRefreshStepUI(st, unlockedNow) {
  const cur = GUIDE_STEPS.find(s => s.n === guideStep) || GUIDE_STEPS[0];
  const prog = guideStepProgress(cur.n, st);
  const stepDone = st.completed || prog.done >= prog.total;

  cur.tasks.forEach(t => {
    const el = document.querySelector('[data-gacc="' + t.id + '"]');
    if (!el) return;
    const badge = el.querySelector('.guide-task-badge');
    if (badge && !st.completed && st.viewed.includes(t.id)) {
      badge.className = 'badge b-approved guide-task-badge';
      badge.innerHTML = ic('check', 11) + '<span>Done</span>';
    }
    const vnote = el.querySelector('[data-gvid-note="' + t.id + '"]');
    if (vnote && !st.completed && st.viewed.includes(t.id)) {
      vnote.classList.add('done');
      vnote.innerHTML = ic('check', 13) + '<span>Video watched — task completed</span>';
    }
  });

  const stepCnt = document.getElementById('guideStepCount');
  if (stepCnt) {
    stepCnt.className = 'badge no-dot ' + (stepDone ? 'b-approved' : 'b-issued');
    stepCnt.textContent = prog.done + ' / ' + prog.total + ' done';
  }

  const hint = document.getElementById('guideFootHint');
  if (hint) {
    if (stepDone) {
      hint.remove();
    } else {
      const rem = prog.total - prog.done;
      hint.textContent = cur.n === GUIDE_STEPS.length
        ? 'Watch the video above to finish'
        : rem + ' task' + (rem > 1 ? 's' : '') + ' remaining in this step';
    }
  }

  const nextBtn = document.getElementById('guideNextBtn');
  if (nextBtn) nextBtn.disabled = !stepDone;
  const finishBtn = document.getElementById('guideFinishBtn');
  if (finishBtn) finishBtn.disabled = !stepDone;

  document.querySelectorAll('.guide-step-btn[data-gstep]').forEach(b => {
    const sn = parseInt(b.dataset.gstep, 10);
    const stepObj = GUIDE_STEPS.find(s => s.n === sn);
    const locked = !st.completed && sn > st.unlocked;
    const on = sn === cur.n;
    const done = st.completed ? sn < cur.n : (sn < cur.n || (sn <= st.unlocked && guideIsStepDone(sn, st) && sn !== cur.n));
    b.classList.toggle('on', on);
    b.classList.toggle('done', done);
    b.classList.toggle('locked', locked);
    if (locked) {
      b.setAttribute('aria-disabled', 'true');
      b.setAttribute('title', 'Complete Step ' + st.unlocked + ' first');
    } else {
      b.removeAttribute('aria-disabled');
      b.removeAttribute('title');
    }
    if (unlockedNow === sn) {
      b.classList.remove('unlock-pop');
      void b.offsetWidth;
      b.classList.add('unlock-pop');
    }
    const num = b.querySelector('.guide-step-num');
    if (num && stepObj) {
      num.innerHTML = locked ? ic('lock', 13) : (done ? ic('check', 13) : esc(stepObj.badge));
    }
    const top = b.querySelector('.guide-step-top');
    if (top) {
      const oldTag = top.querySelector('.guide-step-tag');
      if (oldTag) oldTag.remove();
      const tagText = on ? 'Current' : (done ? 'Done' : (locked ? 'Locked' : ''));
      if (tagText) {
        const span = document.createElement('span');
        span.className = 'guide-step-tag';
        span.textContent = tagText;
        top.appendChild(span);
      }
    }
  });
}

function guideSyncExpandAllBtn(cur) {
  const btn = document.getElementById('guideExpandAll');
  if (cur && btn) {
    const allOpen = cur.tasks.every(t => guideOpen.has(t.id));
    btn.innerHTML = ic(allOpen ? 'shrink' : 'expand', 14) + '<span>' + (allOpen ? 'Collapse all' : 'Expand all') + '</span>';
  }
}

function guideExpandNextAfter(cur, finishedId) {
  if (!cur || !cur.tasks) return;
  const idx = cur.tasks.findIndex(t => t.id === finishedId);
  if (idx === -1) return;
  const next = cur.tasks[idx + 1];
  if (next && !guideOpen.has(next.id)) {
    guideToggleEl('[data-gacc="' + next.id + '"]', guideOpen, next.id);
    guideSyncExpandAllBtn(cur);
  }
}

function guideMarkViewed(ids) {
  const st = guideLoadState();
  const cur = GUIDE_STEPS.find(s => s.n === guideStep);
  if (st.completed) {
    if (cur && ids.length) guideExpandNextAfter(cur, ids[ids.length - 1]);
    return;
  }
  let changed = false;
  ids.forEach(id => {
    if (!st.viewed.includes(id)) {
      st.viewed.push(id);
      changed = true;
    }
  });
  if (changed) {
    if (cur) {
      // Auto-open next task; if it's text-only (no video), mark it done and continue to next video task
      let nextTodo = cur.tasks.find(t => !st.viewed.includes(t.id));
      while (nextTodo) {
        if (!guideOpen.has(nextTodo.id)) {
          guideToggleEl('[data-gacc="' + nextTodo.id + '"]', guideOpen, nextTodo.id);
        }
        if (!guideTaskHasVideo(nextTodo)) {
          st.viewed.push(nextTodo.id);
          nextTodo = cur.tasks.find(t => !st.viewed.includes(t.id));
        } else {
          break;
        }
      }
      guideSaveState(st);
      guideRefreshStepUI(st);
      if (!nextTodo) {
        const msg = cur.n === GUIDE_STEPS.length
          ? 'All tasks done! Click Complete Guide to finish.'
          : 'Step ' + cur.n + ' completed! Click Next to continue.';
        toast(msg, true);
        const footBtn = document.getElementById('guideNextBtn') || document.getElementById('guideFinishBtn');
        if (footBtn) setTimeout(() => guideScrollToEl(footBtn.closest('.guide-foot') || footBtn), 150);
      }
    } else {
      guideSaveState(st);
      guideRefreshStepUI(st);
    }
  }
}

function guideNextStep(n) {
  const st = guideLoadState();
  if (!st.completed && !guideIsStepDone(guideStep, st)) {
    toast('Open all tasks in Step ' + guideStep + ' first.', 'info');
    return;
  }
  let unlockedNow = null;
  if (!st.completed && n > st.unlocked) {
    st.unlocked = n;
    unlockedNow = n;
    guideSaveState(st);
  }
  setGuideStep(n, unlockedNow);
}

function completeGuide() {
  const st = guideLoadState();
  if (!guideIsStepDone(guideStep, st)) {
    toast('Open the task in this step first.', 'info');
    return;
  }
  st.completed = true;
  st.unlocked = GUIDE_STEPS.length;
  guideSaveState(st);
  renderGuide();
  toast('Guide completed! You can now jump to any step anytime.', true);
}

function resetGuideProgress() {
  guideSaveState({ completed: false, unlocked: 1, viewed: [] });
  guideOpen.clear();
  guideStep = 1;
  renderGuide();
  toast('Guide reset. Follow each step from Step 1.', 'info');
}

function setGuideStep(n, unlockedNow) {
  const st = guideLoadState();
  if (!st.completed && n > st.unlocked) {
    toast('Complete Step ' + st.unlocked + ' first to unlock Step ' + n + '.', 'info');
    return;
  }
  if (guideStep === n) return;
  guideStep = n;
  const cur = GUIDE_STEPS.find(s => s.n === guideStep) || GUIDE_STEPS[0];
  const main = document.getElementById('guideMainCard');
  if (!main) { renderGuide(); return; }
  const pct = Math.round((cur.n / GUIDE_STEPS.length) * 100);
  const pill = document.getElementById('guideProgPill');
  if (pill) pill.textContent = 'Step ' + cur.n + ' of ' + GUIDE_STEPS.length;
  const fill = document.getElementById('guideProgFill');
  if (fill) fill.style.width = pct + '%';
  document.querySelectorAll('.guide-step-btn[data-gstep]').forEach(b => {
    const sn = parseInt(b.dataset.gstep, 10);
    const on = sn === cur.n;
    b.setAttribute('aria-selected', String(on));
  });
  main.classList.remove('guide-panel-in');
  main.innerHTML = guideMainInnerHTML(cur, st);
  void main.offsetWidth;
  main.classList.add('guide-panel-in');
  guideBindVideos();
  guideRefreshStepUI(st, unlockedNow);
  const container = document.querySelector('.content');
  if (container && container.scrollTop > 0) {
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    container.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  }
}

function guideToggleEl(selector, set, id) {
  const next = !set.has(id);
  if (next) set.add(id); else set.delete(id);
  const el = document.querySelector(selector);
  if (!el) return;
  el.classList.toggle('open', next);
  const btn = el.querySelector(':scope > button');
  if (btn) btn.setAttribute('aria-expanded', String(next));
  const wrap = el.querySelector(':scope > .guide-collapse');
  if (wrap) {
    wrap.classList.toggle('open', next);
    if (!next) {
      wrap.querySelectorAll('video').forEach(v => v.pause());
    } else {
      let scrolled = false;
      const done = () => {
        if (scrolled) return;
        scrolled = true;
        guideScrollToEl(el);
      };
      const onEnd = e => {
        if (e.target === wrap && e.propertyName === 'grid-template-rows') {
          wrap.removeEventListener('transitionend', onEnd);
          done();
        }
      };
      wrap.addEventListener('transitionend', onEnd);
      setTimeout(done, 240);
    }
  }
}

function toggleGuideTask(id) {
  const wasOpen = guideOpen.has(id);
  guideToggleEl('[data-gacc="' + id + '"]', guideOpen, id);
  const cur = GUIDE_STEPS.find(s => s.n === guideStep);
  const task = cur && cur.tasks.find(t => t.id === id);
  if (!wasOpen && task && !guideTaskHasVideo(task)) {
    guideMarkViewed([id]);
  }
  const btn = document.getElementById('guideExpandAll');
  if (cur && btn) {
    const allOpen = cur.tasks.every(t => guideOpen.has(t.id));
    btn.innerHTML = ic(allOpen ? 'shrink' : 'expand', 14) + '<span>' + (allOpen ? 'Collapse all' : 'Expand all') + '</span>';
  }
}

function toggleGuideSub(id) {
  guideToggleEl('[data-gsub="' + id + '"]', guideSubOpen, id);
}

function toggleGuideReview(id) {
  guideToggleEl('[data-gacc="' + id + '"]', guideReviewOpen, id);
}

function toggleGuideExpandAll() {
  const cur = GUIDE_STEPS.find(s => s.n === guideStep);
  if (!cur) return;
  const allOpen = cur.tasks.every(t => guideOpen.has(t.id));
  const next = !allOpen;
  cur.tasks.forEach(t => {
    if (next) guideOpen.add(t.id); else guideOpen.delete(t.id);
    const el = document.querySelector('[data-gacc="' + t.id + '"]');
    if (el) {
      el.classList.toggle('open', next);
      const btn = el.querySelector(':scope > button');
      if (btn) btn.setAttribute('aria-expanded', String(next));
      const wrap = el.querySelector(':scope > .guide-collapse');
      if (wrap) {
        wrap.classList.toggle('open', next);
        if (!next) wrap.querySelectorAll('video').forEach(v => v.pause());
      }
    }
  });
  if (next) {
    const noVidIds = cur.tasks.filter(t => !guideTaskHasVideo(t)).map(t => t.id);
    if (noVidIds.length) guideMarkViewed(noVidIds);
    const main = document.getElementById('guideMainCard');
    if (main) setTimeout(() => guideScrollToEl(main), 240);
  }
  const btn = document.getElementById('guideExpandAll');
  if (btn) btn.innerHTML = ic(next ? 'shrink' : 'expand', 14) + '<span>' + (next ? 'Collapse all' : 'Expand all') + '</span>';
}
