import { expect, mock, test } from 'claude-code/testing'

// The Board button: a saved board still gets a path when the browser cannot open,
// and a failed board build says why.

const BAND = {
  component: 'AbovePrompt',
  props: { hasSurvey: false, isWorking: false, maxRows: 12, bodyColumns: 100, scroll: { offset: 0, bodyRows: 12 }, view: {} },
} as const

const BOARD_FILE = '/cfg/ponytail/band/board.html'

async function pressBoard($: any, on: any, opts: { opener?: 'exit' | 'throw' | 'ok'; boardWrite?: 'fail' }) {
  mock.clock(on)
  mock.store(on)
  const toasts: string[] = []
  on('env.get', ($: any, e: any) => ({ value: e.name === 'XDG_CONFIG_HOME' ? '/cfg' : undefined }))
  on('fs.list', () => ({ value: [] }))
  on('fs.read', () => ({ deny: 'missing' }) as never)
  on('fs.write', () => opts.boardWrite === 'fail' ? { deny: 'disk full' } as never : { value: undefined })
  on('process.run', ($: any, e: any) => {
    if (e.argv[0] === 'node') return { value: { exitCode: 0, stdout: '', stderr: '' } } as never
    if (e.argv[0] === 'uname') return { value: { exitCode: 0, stdout: 'Linux\n', stderr: '' } } as never
    if (e.argv[0] === 'xdg-open') {
      if (opts.opener === 'throw') return { deny: 'spawn xdg-open ENOENT' } as never
      if (opts.opener === 'exit') return { value: { exitCode: 3, stdout: '', stderr: 'no display\n' } } as never
      return { value: { exitCode: 0, stdout: '', stderr: '' } } as never
    }
    return { value: { exitCode: 0, stdout: '', stderr: '' } } as never
  })
  on('ui.toast', ($: any, e: any) => {
    toasts.push(JSON.stringify(e))
    return { value: undefined }
  })
  const ui = await $.ui.mount({ plugin: 'ponytail', surface: 'terminal', ...BAND })
  await ui.press({ key: 'board' })
  await ui.unmount()
  return { toasts, opened: opts.opener !== undefined }
}

test('board: when the browser exits with an error, the toast gives the saved path and the reason', async ($: any, on: any) => {
  const { toasts } = await pressBoard($, on, { opener: 'exit' })
  expect(toasts.length).toBe(1)
  expect(toasts[0]).toContain(`board saved at ${BOARD_FILE}`)
  expect(toasts[0]).toContain('no display')
})

test('board: when the browser cannot start at all, the toast gives the saved path', async ($: any, on: any) => {
  const { toasts } = await pressBoard($, on, { opener: 'throw' })
  expect(toasts.length).toBe(1)
  expect(toasts[0]).toContain(`board saved at ${BOARD_FILE}`)
  expect(toasts[0]).toContain('spawn xdg-open ENOENT')
})

test('board: when the browser opens, no toast is shown', async ($: any, on: any) => {
  const { toasts } = await pressBoard($, on, { opener: 'ok' })
  expect(toasts).toEqual([])
})

test('board: when the board cannot be written, the toast names the error instead of a fixed message', async ($: any, on: any) => {
  const { toasts } = await pressBoard($, on, { boardWrite: 'fail' })
  expect(toasts.length).toBe(1)
  expect(toasts[0]).toContain('could not open the board: ')
  expect(toasts[0]).toContain('disk full')
  expect(toasts[0]).not.toContain('board saved at')
})
