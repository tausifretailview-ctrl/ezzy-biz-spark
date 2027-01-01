import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { setWorkReportToken, workReportCall } from "@/lib/workReportApi";
import { toast } from "sonner";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Set when an admin gives an employee a new password. Left out, people change their own. */
  employee?: { userId: string; name: string } | null;
}

const MIN_LENGTH = 8;
const EMPTY = { current: "", next: "", again: "" };

/**
 * Changes your own password (the current one is asked again), or lets an admin reset an
 * employee's. Either way the server ends every session signed under the old password.
 */
const WRPasswordModal = ({ open, onOpenChange, employee }: Props) => {
  const [form, setForm] = useState(EMPTY);
  const [problem, setProblem] = useState("");
  const [saving, setSaving] = useState(false);

  // Passwords never stay in the fields after the dialog closes.
  useEffect(() => {
    if (!open) {
      setForm(EMPTY);
      setProblem("");
    }
  }, [open]);

  const set = (key: keyof typeof EMPTY, value: string) => {
    setForm((f) => ({ ...f, [key]: value }));
    setProblem("");
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!employee && !form.current) return setProblem("Enter your current password");
    if (form.next.length < MIN_LENGTH) return setProblem(`The new password must be at least ${MIN_LENGTH} characters`);
    if (form.next !== form.again) return setProblem("The two new passwords do not match");
    setSaving(true);
    try {
      if (employee) {
        await workReportCall("set_password", { user_id: employee.userId, new_password: form.next });
        toast.success(`Password reset for ${employee.name}. Give them the new password.`);
      } else {
        const { token } = await workReportCall<{ token: string }>("change_password", { current_password: form.current, new_password: form.next });
        // The old session ended with the old password; carry on with the new one.
        setWorkReportToken(token);
        toast.success("Password changed");
      }
      onOpenChange(false);
    } catch (err) {
      setProblem(err instanceof Error && err.message ? err.message : "The password could not be changed");
    } finally {
      setSaving(false);
    }
  };

  const field = "border-[#1f2f47] text-white";
  const fieldStyle = { background: "#1a2336" };
  const label = "text-xs block";
  const labelStyle = { color: "#94a3b8" };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md border-[#1f2f47] text-white" style={{ background: "#111827" }}>
        <DialogHeader>
          <DialogTitle className="text-white">{employee ? `Reset password for ${employee.name}` : "Change password"}</DialogTitle>
          <DialogDescription style={{ color: "#94a3b8" }}>
            {employee
              ? `${employee.name} (${employee.userId}) will be signed out and must log in with the new password.`
              : "You stay signed in here. Any other device signed in with the old password is signed out."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSave} className="space-y-4">
          {!employee && (
            <div className="space-y-1">
              <label htmlFor="wr-password-current" className={label} style={labelStyle}>Current password</label>
              <Input id="wr-password-current" type="password" autoComplete="current-password" value={form.current}
                onChange={(e) => set("current", e.target.value)} className={field} style={fieldStyle} />
            </div>
          )}
          <div className="space-y-1">
            <label htmlFor="wr-password-new" className={label} style={labelStyle}>New password (at least {MIN_LENGTH} characters)</label>
            <Input id="wr-password-new" type="password" autoComplete="new-password" value={form.next}
              onChange={(e) => set("next", e.target.value)} className={field} style={fieldStyle} />
          </div>
          <div className="space-y-1">
            <label htmlFor="wr-password-again" className={label} style={labelStyle}>New password again</label>
            <Input id="wr-password-again" type="password" autoComplete="new-password" value={form.again}
              onChange={(e) => set("again", e.target.value)} className={field} style={fieldStyle} />
          </div>
          {problem && <p role="alert" className="text-sm text-red-400">{problem}</p>}
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="border-[#1f2f47] text-white" style={{ background: "#1a2336" }}>Cancel</Button>
            <Button type="submit" disabled={saving} style={{ background: "#22d3ee", color: "#0b1120" }}>
              {saving ? "Saving..." : employee ? "Reset password" : "Change password"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default WRPasswordModal;
