import { describe, it, expect } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DataTable from '../../../src/components/admin/DataTable';

const COLUMNS = [
  { key: 'name', header: 'Name', sortable: true, render: (r) => <span>{r.name}</span> },
  { key: 'age', header: 'Age', sortable: true, sortValue: (r) => r.age },
];

function makeRows(n) {
  return Array.from({ length: n }, (_, i) => ({ id: `id-${i}`, name: `Person ${i}`, age: i }));
}

describe('DataTable', () => {
  it('renders provided rows', () => {
    render(<DataTable columns={COLUMNS} data={[{ id: '1', name: 'Alice', age: 30 }]} />);
    expect(screen.getByText('Alice')).toBeInTheDocument();
    expect(screen.getByText('30')).toBeInTheDocument();
  });

  it('shows empty text when there are no rows', () => {
    render(<DataTable columns={COLUMNS} data={[]} emptyText="Nothing here" />);
    expect(screen.getByText('Nothing here')).toBeInTheDocument();
  });

  it('filters rows via the search box', async () => {
    const user = userEvent.setup();
    render(
      <DataTable
        columns={COLUMNS}
        data={[
          { id: '1', name: 'Alice', age: 30 },
          { id: '2', name: 'Bob', age: 25 },
        ]}
        search={{ placeholder: 'Find', text: (r) => r.name }}
      />,
    );

    await user.type(screen.getByPlaceholderText('Find'), 'Ali');
    expect(screen.getByText('Alice')).toBeInTheDocument();
    expect(screen.queryByText('Bob')).not.toBeInTheDocument();
  });

  it('sorts by clicking a sortable header', async () => {
    const user = userEvent.setup();
    render(<DataTable columns={COLUMNS} data={makeRows(3)} />);

    // Default order: Person 0, 1, 2
    const rows = () => screen.getAllByRole('row');
    // Click "Age" header to sort ascending
    await user.click(screen.getByText('Age'));
    const bodyRows = rows().slice(1); // drop header row
    expect(within(bodyRows[0]).getByText('0')).toBeInTheDocument();
  });

  it('paginates when rows exceed pageSize', () => {
    render(<DataTable columns={COLUMNS} data={makeRows(25)} pageSize={10} />);
    // 10 per page -> first page shows Person 0..9, not Person 10
    expect(screen.getByText('Person 0')).toBeInTheDocument();
    expect(screen.queryByText('Person 10')).not.toBeInTheDocument();
    expect(screen.getByText(/Page 1 of 3/)).toBeInTheDocument();
  });
});