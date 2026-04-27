
import { BudgetItem } from '@/components/BudgetItemManager';

export const useBudgetExport = () => {
  const exportToExcel = (items: BudgetItem[], totalBudget: number) => {
    const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);
    
    // Calculate budget splits
    const itemsWithBudgetSplit = items.map(item => ({
      ...item,
      budgetSplit: totalQuantity > 0 ? (item.quantity / totalQuantity) * totalBudget : 0
    }));

    // Create CSV content
    const headers = ['Item', 'Quantity', 'Budget Split (₹)', 'Status'];
    const csvContent = [
      headers.join(','),
      ...itemsWithBudgetSplit.map(item => [
        `"${item.name}"`,
        item.quantity,
        item.budgetSplit.toFixed(2),
        item.completed ? 'Completed' : 'Pending'
      ].join(',')),
      '', // Empty row
      `"Total Budget","","${totalBudget.toFixed(2)}",""`
    ].join('\n');

    // Create and download file
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `budget_items_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return { exportToExcel };
};
