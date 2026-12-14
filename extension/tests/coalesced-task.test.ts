import { describe, expect, it, vi } from 'vitest';
import { CoalescedTask } from '../src/lib/coalesced-task.js';

describe('CoalescedTask', () => {
  it('serializes work and keeps one latest rerun while busy', async () => {
    let release!: () => void;
    const firstRun = new Promise<void>((resolve) => { release = resolve; });
    const task = vi.fn()
      .mockImplementationOnce(() => firstRun)
      .mockResolvedValue(undefined);
    const runner = new CoalescedTask(task);

    const initial = runner.run(false);
    void runner.run(false);
    void runner.run(true);
    void runner.run(false);
    expect(task).toHaveBeenCalledTimes(1);

    release();
    await initial;
    await runner.idle();

    expect(task).toHaveBeenCalledTimes(2);
    expect(task).toHaveBeenLastCalledWith(true);
  });
});
