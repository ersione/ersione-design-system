import { StrictMode, useState } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { Dialog } from '@ersione/design-system/react';

function Example() {
  const [open, setOpen] = useState(true);
  const [changes, setChanges] = useState(0);
  const [closes, setCloses] = useState(0);

  return <Dialog
    open={open}
    heading="설정"
    onOpenChange={next => { setChanges(n => n + 1); setOpen(next); }}
    onClose={() => setCloses(n => n + 1)}
    data-changes={changes}
    data-closes={closes}
  >
    <button onClick={() => {
      flushSync(() => setOpen(false));
      flushSync(() => setOpen(true));
    }}>즉시 다시 열기</button>
    <form method="dialog"><button type="submit">완료</button></form>
  </Dialog>;
}

createRoot(document.getElementById('root')!).render(<StrictMode><Example /></StrictMode>);
