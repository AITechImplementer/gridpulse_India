-- GridPulse India - PL/pgSQL stored functions, procedure and trigger
-- Apply after the Prisma schema:  psql "$DATABASE_URL" -f prisma/sql/procedures.sql

-- 1. Savings summary for one user (used for dashboard aggregation)
CREATE OR REPLACE FUNCTION fn_user_savings_summary(p_user_id TEXT)
RETURNS TABLE(total_sessions BIGINT, total_energy_kwh NUMERIC, total_carbon_saved_kg NUMERIC)
LANGUAGE plpgsql STABLE AS $$
BEGIN
  RETURN QUERY
  SELECT COUNT(*)::BIGINT,
         COALESCE(ROUND(SUM(s.energy_delivered_kwh)::NUMERIC, 2), 0),
         COALESCE(ROUND((SUM(s.carbon_saved_grams) / 1000.0)::NUMERIC, 3), 0)
  FROM charging_sessions s
  WHERE s.user_id = p_user_id;
END;
$$;

-- 2. Latest carbon intensity per grid region (heatmap read path)
CREATE OR REPLACE FUNCTION fn_latest_region_intensity()
RETURNS TABLE(region_code TEXT, region_name TEXT, intensity_gco2_kwh DOUBLE PRECISION, observed_at TIMESTAMP)
LANGUAGE plpgsql STABLE AS $$
BEGIN
  RETURN QUERY
  SELECT DISTINCT ON (g.code) g.code, g.name, c.intensity_gco2_kwh, c."timestamp"
  FROM grid_regions g
  LEFT JOIN carbon_intensities c ON c.region_code = g.code
  ORDER BY g.code, c."timestamp" DESC NULLS LAST;
END;
$$;

-- 3. Complete a schedule atomically: mark completed + create the charging session
CREATE OR REPLACE PROCEDURE sp_complete_schedule(p_schedule_id TEXT, p_user_id TEXT, p_energy_kwh DOUBLE PRECISION)
LANGUAGE plpgsql AS $$
DECLARE
  v_sched charging_schedules%ROWTYPE;
  v_start TIMESTAMP;
  v_end   TIMESTAMP;
BEGIN
  SELECT * INTO v_sched FROM charging_schedules WHERE id = p_schedule_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Schedule % not found', p_schedule_id USING ERRCODE = 'P0002';
  END IF;
  IF v_sched.user_id <> p_user_id THEN
    RAISE EXCEPTION 'Schedule does not belong to user' USING ERRCODE = '42501';
  END IF;
  IF v_sched.status NOT IN ('pending', 'active') THEN
    RAISE EXCEPTION 'Schedule already %', v_sched.status USING ERRCODE = '22023';
  END IF;
  SELECT MIN((iv->>'start')::TIMESTAMP), MAX((iv->>'end')::TIMESTAMP)
    INTO v_start, v_end FROM jsonb_array_elements(v_sched.intervals) iv;
  UPDATE charging_schedules SET status = 'completed', updated_at = NOW() WHERE id = p_schedule_id;
  INSERT INTO charging_sessions (id, schedule_id, user_id, start_time, end_time,
                                 energy_delivered_kwh, carbon_saved_grams)
  VALUES (gen_random_uuid()::TEXT, p_schedule_id, p_user_id,
          COALESCE(v_start, NOW()), COALESCE(v_end, NOW()),
          p_energy_kwh, v_sched.carbon_saved_grams);
END;
$$;

-- 4. Purge expired or revoked refresh tokens; returns rows deleted
CREATE OR REPLACE FUNCTION fn_purge_refresh_tokens()
RETURNS INTEGER LANGUAGE plpgsql AS $$
DECLARE v_count INTEGER;
BEGIN
  DELETE FROM refresh_tokens WHERE expires_at < NOW() OR is_revoked = TRUE;
  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
END;
$$;

-- 5. Trigger: enforce schedule state-of-charge rules at the database level
CREATE OR REPLACE FUNCTION trg_validate_schedule_soc()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.current_soc < 0 OR NEW.target_soc > 100 OR NEW.target_soc <= NEW.current_soc THEN
    RAISE EXCEPTION 'Invalid SoC: current %, target %', NEW.current_soc, NEW.target_soc
      USING ERRCODE = '23514';
  END IF;
  RETURN NEW;
END;
$$;
DROP TRIGGER IF EXISTS validate_schedule_soc ON charging_schedules;
CREATE TRIGGER validate_schedule_soc
  BEFORE INSERT OR UPDATE OF current_soc, target_soc ON charging_schedules
  FOR EACH ROW EXECUTE FUNCTION trg_validate_schedule_soc();
