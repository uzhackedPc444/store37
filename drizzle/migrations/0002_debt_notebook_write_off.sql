ALTER TABLE public.debt_records ADD COLUMN written_off numeric NOT NULL DEFAULT 0, ADD COLUMN written_off_at timestamptz, ADD COLUMN write_off_reason text NOT NULL DEFAULT '';
DO $migration$
DECLARE original text; changed text;
BEGIN
 original := pg_get_functiondef('public.store_action'::regproc);
 changed := replace(original, 'ELSIF p_action=''repayment'' THEN', $branch$ELSIF p_action='debt_write_off' THEN
 did:=(p_data->>'debt_id')::uuid;
 SELECT sale_id INTO sid FROM debt_records WHERE id=did;
 IF sid IS NULL THEN RAISE EXCEPTION 'Qarz topilmadi'; END IF;
 PERFORM 1 FROM sales WHERE id=sid FOR UPDATE;
 SELECT * INTO STRICT dr FROM debt_records WHERE id=did FOR UPDATE;
 amount:=greatest(0,dr.amount-dr.paid-dr.written_off);
 IF amount<=0 THEN RAISE EXCEPTION 'Qarz allaqachon yopilgan'; END IF;
 IF length(trim(coalesce(p_data->>'reason','')))<3 THEN RAISE EXCEPTION 'Qarzni yopish sababini kiriting'; END IF;
 old_data:=to_jsonb(dr);
 UPDATE debt_records SET written_off=written_off+amount,written_off_at=now(),write_off_reason=trim(p_data->>'reason') WHERE id=did RETURNING to_jsonb(debt_records.*) INTO result;
 INSERT INTO audit_logs(action,entity_id,actor_id,before_data,after_data) VALUES('debt_write_off',did,auth.uid(),old_data,result);
 RETURN result;
 ELSIF p_action='repayment' THEN$branch$);
 IF changed=original THEN RAISE EXCEPTION 'Repayment branch not found'; END IF;
 changed:=replace(changed,'amount>dr.amount-dr.paid','amount>greatest(0,dr.amount-dr.paid-dr.written_off)');
 EXECUTE changed;
 original:=pg_get_functiondef('public.store_overview'::regproc);
 changed:=replace(original,'sum(amount-paid)','sum(greatest(0,amount-paid-written_off))');
 changed:=replace(changed,'c.phone,s.receipt,','c.phone,s.receipt,s.status sale_status,coalesce((SELECT jsonb_agg(i ORDER BY i.name) FROM sale_items i WHERE i.sale_id=d.sale_id),''[]'') items,');
 IF changed=original THEN RAISE EXCEPTION 'Overview pattern not found'; END IF;
 EXECUTE changed;
 original:=pg_get_functiondef('public.store_report'::regproc);
 changed:=replace(original,'sum(amount-paid)','sum(greatest(0,amount-paid-written_off))');
 IF changed=original THEN RAISE EXCEPTION 'Report pattern not found'; END IF;
 EXECUTE changed;
END $migration$;