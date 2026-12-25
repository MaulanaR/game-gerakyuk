const paths={
home:'M3 10 12 3l9 7v10H15v-7H9v7H3Z',
help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3c-1 .4-1 1-1 2m0 3h.01',
full:'M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5',
sound:'M3 9h4l5-5v16l-5-5H3ZM16 8q4 4 0 8m3-11q6 7 0 14',
mute:'M3 9h4l5-5v16l-5-5H3Zm13 0 6 6m0-6-6 6',
people:'M14 21v-2q0-5-6-5t-6 5v2M12 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0m4-3q6 3 0 7m1 4q5 0 5 6',
camera:'M3 6h12v12H3Zm12 4 6-3v10l-6-3',
level:'M4 20V14h2v6Zm7 0V9h2v11Zm7 0V4h2v16Z',
star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z',
play:'M6 4Q6 2 8 3L21 11Q22 12 21 13L8 21Q6 22 6 20Z',
pause:'M6 4h3v16H6Zm9 0h3v16h-3Z',
lock:'M5 10h14v11H5Zm3 0V7a4 4 0 0 1 8 0v3m-4 5v2',
grid:'M3 3h6v6H3Zm12 0h6v6h-6ZM3 15h6v6H3Zm12 0h6v6h-6Z',
keys:'M2 5h20v14H2Zm4 4h.1m4 0h.1m4 0h.1m4 0h.1M8 15h8'}
export function icon(key){return '<i><svg aria-hidden="true" viewBox="0 0 24 24" fill="'+(['play','pause','grid','star','level'].includes(key)?'currentColor':'none')+'" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[key]+'"/></svg></i>'}
document.querySelectorAll('[data-i]').forEach(i=>i.outerHTML=icon(i.dataset.i))
