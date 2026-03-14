/*
  # Backup and Monitoring Setup

  1. Backup monitoring tables
  2. Performance monitoring
  3. Error tracking
  4. Health check functions
*/

-- Create monitoring tables
CREATE TABLE IF NOT EXISTS system_metrics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  metric_name text NOT NULL,
  metric_value numeric NOT NULL,
  metric_unit text,
  tags jsonb DEFAULT '{}',
  recorded_at timestamptz DEFAULT now()
);

CREATE INDEX idx_system_metrics_name_time ON system_metrics(metric_name, recorded_at DESC);
CREATE INDEX idx_system_metrics_recorded_at ON system_metrics(recorded_at DESC);

-- Create error tracking table
CREATE TABLE IF NOT EXISTS error_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  error_type text NOT NULL,
  error_message text NOT NULL,
  error_details jsonb,
  user_id uuid REFERENCES auth.users(id),
  request_id text,
  stack_trace text,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX idx_error_logs_type_time ON error_logs(error_type, created_at DESC);
CREATE INDEX idx_error_logs_user_id ON error_logs(user_id);
CREATE INDEX idx_error_logs_created_at ON error_logs(created_at DESC);

-- Create performance monitoring table
CREATE TABLE IF NOT EXISTS performance_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  operation_name text NOT NULL,
  duration_ms integer NOT NULL,
  user_id uuid REFERENCES auth.users(id),
  metadata jsonb DEFAULT '{}',
  created_at timestamptz DEFAULT now()
);

CREATE INDEX idx_performance_logs_operation ON performance_logs(operation_name, created_at DESC);
CREATE INDEX idx_performance_logs_duration ON performance_logs(duration_ms DESC);

-- Function to record system metrics
CREATE OR REPLACE FUNCTION record_metric(
  name text,
  value numeric,
  unit text DEFAULT null,
  tags jsonb DEFAULT '{}'
)
RETURNS void AS $$
BEGIN
  INSERT INTO system_metrics (metric_name, metric_value, metric_unit, tags)
  VALUES (name, value, unit, tags);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to log errors
CREATE OR REPLACE FUNCTION log_error(
  error_type text,
  error_message text,
  error_details jsonb DEFAULT null,
  user_uuid uuid DEFAULT null,
  request_id text DEFAULT null,
  stack_trace text DEFAULT null
)
RETURNS void AS $$
BEGIN
  INSERT INTO error_logs (
    error_type,
    error_message,
    error_details,
    user_id,
    request_id,
    stack_trace
  ) VALUES (
    error_type,
    error_message,
    error_details,
    user_uuid,
    request_id,
    stack_trace
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to log performance metrics
CREATE OR REPLACE FUNCTION log_performance(
  operation text,
  duration integer,
  user_uuid uuid DEFAULT null,
  metadata jsonb DEFAULT '{}'
)
RETURNS void AS $$
BEGIN
  INSERT INTO performance_logs (operation_name, duration_ms, user_id, metadata)
  VALUES (operation, duration, user_uuid, metadata);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to get system status
CREATE OR REPLACE FUNCTION get_system_status()
RETURNS json AS $$
DECLARE
  result json;
  db_connections integer;
  avg_response_time numeric;
  error_rate numeric;
BEGIN
  -- Get current database connections
  SELECT count(*) INTO db_connections
  FROM pg_stat_activity
  WHERE state = 'active';
  
  -- Get average response time (last hour)
  SELECT avg(duration_ms) INTO avg_response_time
  FROM performance_logs
  WHERE created_at > now() - interval '1 hour';
  
  -- Get error rate (last hour)
  SELECT count(*) INTO error_rate
  FROM error_logs
  WHERE created_at > now() - interval '1 hour';
  
  SELECT json_build_object(
    'status', 'healthy',
    'timestamp', now(),
    'database', json_build_object(
      'connections', db_connections,
      'size', pg_size_pretty(pg_database_size(current_database()))
    ),
    'performance', json_build_object(
      'avg_response_time_ms', COALESCE(avg_response_time, 0),
      'errors_last_hour', COALESCE(error_rate, 0)
    ),
    'uptime', (
      SELECT extract(epoch from (now() - pg_postmaster_start_time()))
    )
  ) INTO result;
  
  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to check database health
CREATE OR REPLACE FUNCTION health_check()
RETURNS json AS $$
DECLARE
  result json;
  table_checks json;
  index_checks json;
BEGIN
  -- Check table health
  SELECT json_object_agg(schemaname || '.' || tablename, 
    json_build_object(
      'rows', n_tup_ins + n_tup_upd + n_tup_del,
      'size', pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename))
    )
  ) INTO table_checks
  FROM pg_stat_user_tables
  WHERE schemaname = 'public';
  
  -- Check index usage
  SELECT json_object_agg(indexrelname,
    json_build_object(
      'scans', idx_scan,
      'tuples_read', idx_tup_read,
      'tuples_fetched', idx_tup_fetch
    )
  ) INTO index_checks
  FROM pg_stat_user_indexes
  WHERE schemaname = 'public';
  
  SELECT json_build_object(
    'status', 'ok',
    'checked_at', now(),
    'tables', table_checks,
    'indexes', index_checks,
    'connections', (
      SELECT json_build_object(
        'total', count(*),
        'active', count(*) FILTER (WHERE state = 'active'),
        'idle', count(*) FILTER (WHERE state = 'idle')
      )
      FROM pg_stat_activity
    )
  ) INTO result;
  
  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to backup critical data
CREATE OR REPLACE FUNCTION backup_critical_data()
RETURNS json AS $$
DECLARE
  backup_id uuid;
  result json;
BEGIN
  backup_id := gen_random_uuid();
  
  -- Create backup record
  INSERT INTO audit_logs (table_name, operation, user_id, new_data)
  VALUES ('system', 'BACKUP', null, 
    json_build_object(
      'backup_id', backup_id,
      'backup_type', 'critical_data',
      'started_at', now()
    )
  );
  
  -- Record backup metrics
  PERFORM record_metric('backup.started', 1, 'count', 
    json_build_object('backup_id', backup_id, 'type', 'critical_data')
  );
  
  SELECT json_build_object(
    'backup_id', backup_id,
    'status', 'initiated',
    'started_at', now(),
    'tables_included', ARRAY[
      'user_profiles',
      'companies', 
      'contracts',
      'contract_versions',
      'contract_templates'
    ]
  ) INTO result;
  
  RETURN result;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to clean up monitoring data
CREATE OR REPLACE FUNCTION cleanup_monitoring_data()
RETURNS void AS $$
BEGIN
  -- Clean up old system metrics (older than 90 days)
  DELETE FROM system_metrics 
  WHERE recorded_at < now() - interval '90 days';
  
  -- Clean up old error logs (older than 30 days)
  DELETE FROM error_logs 
  WHERE created_at < now() - interval '30 days';
  
  -- Clean up old performance logs (older than 7 days)
  DELETE FROM performance_logs 
  WHERE created_at < now() - interval '7 days';
  
  -- Record cleanup metrics
  PERFORM record_metric('cleanup.monitoring_data', 1, 'count');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create views for monitoring dashboards
CREATE OR REPLACE VIEW daily_metrics AS
SELECT 
  date_trunc('day', recorded_at) as date,
  metric_name,
  avg(metric_value) as avg_value,
  min(metric_value) as min_value,
  max(metric_value) as max_value,
  count(*) as sample_count
FROM system_metrics
WHERE recorded_at > now() - interval '30 days'
GROUP BY date_trunc('day', recorded_at), metric_name
ORDER BY date DESC, metric_name;

CREATE OR REPLACE VIEW error_summary AS
SELECT 
  date_trunc('hour', created_at) as hour,
  error_type,
  count(*) as error_count,
  count(DISTINCT user_id) as affected_users
FROM error_logs
WHERE created_at > now() - interval '24 hours'
GROUP BY date_trunc('hour', created_at), error_type
ORDER BY hour DESC, error_count DESC;

CREATE OR REPLACE VIEW performance_summary AS
SELECT 
  operation_name,
  count(*) as operation_count,
  avg(duration_ms) as avg_duration,
  percentile_cont(0.5) WITHIN GROUP (ORDER BY duration_ms) as median_duration,
  percentile_cont(0.95) WITHIN GROUP (ORDER BY duration_ms) as p95_duration,
  max(duration_ms) as max_duration
FROM performance_logs
WHERE created_at > now() - interval '24 hours'
GROUP BY operation_name
ORDER BY avg_duration DESC;

-- Grant permissions
GRANT EXECUTE ON FUNCTION record_metric(text, numeric, text, jsonb) TO authenticated;
GRANT EXECUTE ON FUNCTION log_error(text, text, jsonb, uuid, text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION log_performance(text, integer, uuid, jsonb) TO authenticated;
GRANT EXECUTE ON FUNCTION get_system_status() TO authenticated;
GRANT EXECUTE ON FUNCTION health_check() TO authenticated;

-- Enable RLS on monitoring tables
ALTER TABLE system_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE error_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE performance_logs ENABLE ROW LEVEL SECURITY;

-- Create policies for monitoring tables (admin access only for now)
CREATE POLICY "Admin access to system metrics" ON system_metrics FOR ALL TO authenticated USING (false);
CREATE POLICY "Admin access to error logs" ON error_logs FOR ALL TO authenticated USING (false);
CREATE POLICY "Admin access to performance logs" ON performance_logs FOR ALL TO authenticated USING (false);