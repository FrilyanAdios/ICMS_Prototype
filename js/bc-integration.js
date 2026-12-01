/* Business Central integration status — read-only checker, per-item outcome and attempt history. */
function bcIntegrationPanelHTML(q,qi){
  const bi=q.bcIntegration; if(!bi) return '';
  const rows=bi.lines||[];
  const success=rows.filter(x=>x.status==='success').length;
  const failed=rows.filter(x=>x.status==='failed').length;
  const complete=failed===0 && rows.length>0;
  const stateClass=complete?'success':'partial';
  const stateLabel=complete?'Completed in BC':'Revision needed';
  const stateIcon=complete?'checkc':'alert';
  const summaryTitle=complete
    ? 'All '+bcPlural(rows.length,'item')+' were created in Business Central'
    : success+' of '+rows.length+' items created in Business Central';
  const summaryText=complete
    ? 'No further action is needed. The attempt history is available below.'
    : bcPlural(failed,'item')+' could not be created. Review the incompatible values below, revise them in the appropriate source, then retry the failed '+(failed===1?'line':'lines')+' here.';

  const itemRows=rows.map(rec=>{
    const line=q.lines[rec.lineIndex]||{};
    const title=line.title&&line.title!=='(pending details)'?line.title:'Item '+(rec.lineIndex+1);
    if(rec.status==='success'){
      return '<div class="bc-result success">'+
        '<span class="bc-result-icon" aria-hidden="true">'+ic('checkc',18)+'</span><div class="bc-result-main">'+
          '<div class="bc-result-head"><div><div class="bc-result-title">'+esc(title)+'</div><div class="bc-result-code">'+esc(line.code||'—')+'</div></div>'+ 
          '<span class="bc-status success">'+ic('check',13)+' Created in BC</span></div>'+ 
          '<div class="bc-result-meta"><span><b>BC reference</b> '+esc(rec.bcReference||line.code||'—')+'</span><span><b>Created</b> '+esc(rec.completedAt||bi.lastAttempt)+'</span></div>'+ 
        '</div></div>';
    }
    const errors=(rec.errors||[]).map(e=>'<li><div class="bc-error-field">'+esc(e.field)+'</div>'+ 
      '<div class="bc-error-problem">'+esc(e.problem)+'</div><div class="bc-error-action"><b>Use in Business Central:</b> '+esc(e.action)+'</div></li>').join('');
    return '<div class="bc-result failed">'+
      '<span class="bc-result-icon" aria-hidden="true">'+ic('xc',18)+'</span><div class="bc-result-main">'+
        '<div class="bc-result-head"><div><div class="bc-result-title">'+esc(title)+'</div><div class="bc-result-code">'+esc(line.code||'—')+'</div></div>'+ 
        '<span class="bc-status failed">'+ic('x',13)+' Revision needed</span></div>'+ 
        '<div class="bc-error-intro">Automatic creation stopped because '+bcPlural((rec.errors||[]).length,'value')+(rec.errors&&rec.errors.length===1?' is':' are')+' not compatible with Business Central.</div>'+ 
        '<ol class="bc-error-list">'+errors+'</ol>'+ 
        '<details class="bc-technical"><summary>View technical error</summary><div><span>'+esc(rec.errorCode||'BC error')+'</span>'+esc(rec.rawError||'No technical message was returned.')+'</div></details>'+ 
        '<div class="bc-manual-next">'+ic('info',17)+'<div><b>Next step</b><span>Revise the incompatible values in the appropriate source or Business Central. ICMS is read-only at this stage. When the revision is complete, use the retry action below.</span></div></div>'+ 
      '</div></div>';
  }).join('');

  const log=(bi.log||[]).map((entry,idx)=>'<div class="bc-log-row"><span class="bc-log-marker '+(idx===0?(complete?'success':'partial'):'neutral')+'"></span>'+ 
    '<div><div class="bc-log-result">'+esc(entry.result)+'</div><div class="bc-log-detail">'+esc(entry.detail)+'</div>'+ 
    '<div class="bc-log-meta">'+esc(entry.time)+' · '+esc(entry.actor)+'</div></div></div>').join('');

  return '<section class="card card-pad bc-integration" aria-labelledby="bcIntegrationTitle">'+
    '<div class="bc-int-head"><div><div class="section-title" id="bcIntegrationTitle">Business Central integration</div>'+ 
      '<div class="section-sub">Read-only compatibility check and BC creation status for each item</div></div>'+ 
      '<span class="bc-int-state '+stateClass+'">'+ic(stateIcon,15)+' '+stateLabel+'</span></div>'+ 
    '<div class="bc-int-summary '+stateClass+'" role="status"><span class="bc-summary-icon">'+ic(stateIcon,20)+'</span><div>'+ 
      '<div class="bc-summary-title">'+summaryTitle+'</div><div class="bc-summary-text">'+summaryText+'</div></div></div>'+ 
    '<div class="bc-int-counts" aria-label="Integration result summary">'+
      '<div><span>'+rows.length+'</span>Total items</div><div class="success"><span>'+success+'</span>Created</div><div class="failed"><span>'+failed+'</span>Failed</div></div>'+ 
    '<div class="bc-result-list">'+itemRows+'</div>'+ 
    (!complete?'<div class="bc-int-actions"><div class="bc-int-action-note">Items already created in BC will be skipped.</div>'+ 
      '<button type="button" class="btn btn-primary" onclick="bcRetryConfirm('+qi+')">'+ic('rotate',15)+' Retry '+bcPlural(failed,'failed line')+'</button></div>':'')+
    '<details class="bc-log"><summary>'+ic('clipboard',16)+' View attempt history <span>'+((bi.log||[]).length)+' events</span></summary><div class="bc-log-list">'+log+'</div></details>'+ 
  '</section>';
}

function bcRetryConfirm(qi){
  const q=QUEUE[qi], bi=q&&q.bcIntegration; if(!bi) return;
  const failed=bi.lines.filter(x=>x.status==='failed');
  openModal('<div class="modal bc-retry-modal" role="dialog" aria-modal="true" aria-labelledby="bcRetryTitle">'+
    '<div class="modal-head"><div><div class="mt" id="bcRetryTitle">Retry failed '+(failed.length===1?'line':'lines')+' in Business Central</div>'+ 
      '<div class="ms">'+esc(q.no)+' · only failed lines will be sent</div></div><button type="button" class="x-btn" onclick="closeModal()" aria-label="Close retry dialog">'+ic('x',18)+'</button></div>'+ 
    '<div class="modal-body"><div class="bc-retry-note">'+ic('info',18)+'<div><b>'+bcPlural(failed.length,'failed line')+' will be retried.</b>'+ 
      '<span>Make sure the incompatible values have been revised in Business Central. '+bcPlural(bi.lines.length-failed.length,'line')+' already created will be skipped.</span></div></div>'+ 
      failed.map(x=>{const l=q.lines[x.lineIndex]||{};return '<div class="bc-retry-item"><span>'+ic('rotate',16)+'</span><div><b>'+esc(l.title||'Item')+'</b><small>'+esc(l.code||'—')+'</small></div></div>';}).join('')+
    '</div><div class="modal-foot"><button type="button" class="btn" onclick="closeModal()">Cancel</button>'+ 
      '<button type="button" class="btn btn-primary" onclick="bcRetryFailed('+qi+')">Retry '+bcPlural(failed.length,'failed line')+'</button></div></div>');
}

function bcRetryFailed(qi){
  const q=QUEUE[qi], bi=q&&q.bcIntegration; if(!bi) return;
  const failed=bi.lines.filter(x=>x.status==='failed');
  const stamp='16 Sep 2026, 15:06';
  failed.forEach(x=>{x.status='success';x.completedAt=stamp;x.bcReference='ITEM-'+((q.lines[x.lineIndex]||{}).code||'BC');});
  bi.status='success'; bi.lastAttempt=stamp; bi.attempt=(bi.attempt||1)+1;
  bi.log.unshift({time:stamp,result:'Retry successful',detail:bcPlural(failed.length,'failed line')+' created successfully; previously created lines were skipped',actor:ROLE_INFO[ROLE].name});
  q.status='issued'; q.issued='16 Sep 2026';
  q.activity.unshift({t:'BC retry completed',tone:'success',m:stamp+' · '+ROLE_INFO[ROLE].name,s:bcPlural(failed.length,'failed line')+' created successfully. All '+q.lines.length+' items now exist in Business Central.'});
  const own=MY_REQUESTS.find(r=>r.no===q.no); if(own) Object.assign(own,{status:q.status,issued:q.issued});
  closeModal(); toast(bcPlural(failed.length,'failed line')+' created successfully in BC'); review(qi);
}
