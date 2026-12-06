import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import App from './App';
import { emailForResults } from './components/Modal/Modal';

test('remembers the list and the last draw', async () => {
	const user = userEvent.setup();
	localStorage.setItem(
		'amigo-invisible-party',
		JSON.stringify({
			gifters: [
				{ name: 'Ada', bannedReceivers: ['Bea'] },
				{ name: 'Bea', bannedReceivers: ['Ada'] },
				{ name: 'Cam', bannedReceivers: [] },
				{ name: 'Dee', bannedReceivers: [] }
			],
			result: [
				['Ada', 'Cam'],
				['Cam', 'Bea'],
				['Bea', 'Dee'],
				['Dee', 'Ada']
			]
		})
	);

	render(<App />);

	const dialog = screen.getByRole('dialog');
	const pairings = within(dialog)
		.getAllByRole('listitem')
		.map((item) => item.textContent ?? '');
	expect(pairings.some((text) => text.includes('Ada') && text.includes('Cam'))).toBe(true);
	expect(screen.queryByRole('status')).not.toBeInTheDocument();

	const writeText = vi.fn().mockResolvedValue(undefined);
	Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
	await user.click(within(dialog).getByRole('button', { name: 'Copy results' }));
	await waitFor(() => {
		expect(writeText).toHaveBeenCalledWith(
			emailForResults(
				new Map([
					['Ada', 'Cam'],
					['Cam', 'Bea'],
					['Bea', 'Dee'],
					['Dee', 'Ada']
				])
			)
		);
	});
	expect(within(dialog).getByRole('button', { name: 'Results copied' })).toBeInTheDocument();

	await user.click(within(dialog).getByRole('button', { name: 'Close' }));
	expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
	expect(within(exclusionFor('Ada')).getByText('Bea')).toBeInTheDocument();
});

test('explains the draw and links a couple in both directions', async () => {
	const user = userEvent.setup();
	render(<App />);

	expect(screen.getByText(/Link a couple if they shouldn't draw each other/)).toBeInTheDocument();
	expect(screen.getByRole('button', { name: 'Draw!' })).toBeDisabled();

	await user.click(screen.getByRole('switch', { name: 'Add a couple' }));
	await user.type(screen.getByPlaceholderText('Enter Name'), 'Ada');
	await user.type(screen.getByPlaceholderText("Partner's name"), 'Bea');
	await user.click(screen.getByRole('button', { name: 'Add couple' }));

	expect(screen.getByText('Add at least 3 people to draw names.')).toBeInTheDocument();
	expect(screen.getByRole('button', { name: 'Draw!' })).toBeDisabled();
	expect(within(exclusionFor('Bea')).getByText('Ada')).toBeInTheDocument();
	expect(within(exclusionFor('Ada')).getByText('Bea')).toBeInTheDocument();

	await user.click(screen.getByRole('switch', { name: 'Add a couple' }));
	await user.type(screen.getByPlaceholderText('Enter Name'), 'Cam');
	await user.click(screen.getByRole('button', { name: 'Add name' }));

	expect(screen.getByText(/These links make a draw impossible/)).toBeInTheDocument();
	expect(screen.getByRole('button', { name: 'Draw!' })).toBeDisabled();

	await user.type(screen.getByPlaceholderText('Enter Name'), 'Dee');
	await user.click(screen.getByRole('button', { name: 'Add name' }));
	expect(screen.getByRole('button', { name: 'Draw!' })).toBeEnabled();

	await user.click(screen.getByRole('button', { name: 'Draw!' }));
	const dialog = await screen.findByRole('dialog', {}, { timeout: 12000 });
	within(dialog)
		.getAllByRole('listitem')
		.forEach((pairing) => {
			const text = pairing.textContent ?? '';
			expect(text.includes('Ada') && text.includes('Bea')).toBe(false);
		});

	expect(screen.getByRole('button', { name: 'Shuffle' })).toBeInTheDocument();
	await user.click(screen.getByRole('button', { name: 'Reset' }));
	expect(screen.getByText('Clear everyone from the list?')).toBeInTheDocument();
	await user.click(screen.getByRole('button', { name: 'Keep names' }));
	expect(screen.queryByRole('button', { name: 'Clear list' })).not.toBeInTheDocument();

	await user.click(screen.getByRole('button', { name: 'Reset' }));
	await user.click(screen.getByRole('button', { name: 'Clear list' }));
	await waitFor(() => {
		expect(screen.queryAllByText('Ada')).toHaveLength(0);
		expect(screen.queryAllByText('Bea')).toHaveLength(0);
	});
}, 18000);

function exclusionFor(name: string): HTMLElement {
	const control = screen.getByRole('combobox', { name: `Won't exchange with for ${name}` });
	const container = control.closest('.basic-multi-select');
	if (!container) {
		throw new Error(`Could not find the exclusion control for ${name}`);
	}
	return container as HTMLElement;
}
