DO $migration$
DECLARE original text; changed text;
BEGIN
 original := pg_get_functiondef('public.store_action'::regproc);
 changed := replace(original, 'UPDATE debt_records SET paid=paid+amount WHERE id=did', 'qty:=amount; UPDATE debt_records SET paid=paid+qty WHERE id=did');
 changed := replace(changed, 'UPDATE debt_records SET written_off=written_off+amount,', 'qty:=amount; UPDATE debt_records SET written_off=written_off+qty,');
 IF changed=original THEN RAISE EXCEPTION 'Debt pattern not found'; END IF;
 EXECUTE changed;
END $migration$;