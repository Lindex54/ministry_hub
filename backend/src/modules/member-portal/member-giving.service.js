import { getPool } from "../../config/database.js";

export async function getMemberGivingData(memberId) {
  const [[transactions], [pledges], [funds]] = await Promise.all([
    getPool().query("SELECT * FROM member_giving_transactions WHERE member_id = ? ORDER BY transaction_date DESC, id DESC", [memberId]),
    getPool().query("SELECT * FROM member_giving_pledges WHERE member_id = ? ORDER BY status = 'Active' DESC, due_date ASC", [memberId]),
    getPool().query("SELECT fund, SUM(amount) AS total FROM member_giving_transactions WHERE member_id = ? AND status = 'Confirmed' GROUP BY fund ORDER BY total DESC", [memberId]),
  ]);
  const confirmed = transactions.filter((item) => item.status === "Confirmed");
  const currentYear = String(new Date().getFullYear());
  return {
    summary: {
      totalConfirmed: confirmed.reduce((sum, item) => sum + Number(item.amount), 0),
      thisYear: confirmed.filter((item) => String(item.transaction_date).startsWith(currentYear)).reduce((sum, item) => sum + Number(item.amount), 0),
      transactionCount: confirmed.length,
      activePledges: pledges.filter((item) => item.status === "Active").length,
    },
    funds: funds.map((item) => ({ name: item.fund, total: Number(item.total) })),
    transactions: transactions.map((item) => ({
      id: String(item.id), date: item.transaction_date, amount: Number(item.amount),
      fund: item.fund, method: item.payment_method ?? "", reference: item.reference ?? "",
      receiptNumber: item.receipt_number ?? "", status: item.status,
    })),
    pledges: pledges.map((item) => ({
      id: String(item.id), fund: item.fund, amount: Number(item.pledged_amount),
      paid: Number(item.amount_paid), startDate: item.start_date ?? "", dueDate: item.due_date ?? "",
      status: item.status,
    })),
  };
}
