import { NodeSDK } from '@opentelemetry/sdk-node';
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';
import { PrometheusExporter } from '@opentelemetry/exporter-prometheus';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { Resource } from '@opentelemetry/resources';
import { SemanticResourceAttributes } from '@opentelemetry/semantic-conventions';

/**
 * OpenTelemetry Instrumentation for MediConnect
 * Provides distributed tracing, metrics, and KPIs
 */
export function initTelemetry(serviceName: string) {
  const prometheusExporter = new PrometheusExporter({
    port: 9464,
  });

  const traceExporter = new OTLPTraceExporter({
    url: process.env.OTEL_EXPORTER_OTLP_ENDPOINT || 'http://localhost:4318/v1/traces',
  });

  const sdk = new NodeSDK({
    resource: new Resource({
      [SemanticResourceAttributes.SERVICE_NAME]: serviceName,
      [SemanticResourceAttributes.SERVICE_VERSION]: '1.0.0',
      [SemanticResourceAttributes.DEPLOYMENT_ENVIRONMENT]:
        process.env.NODE_ENV || 'development',
    }),
    traceExporter,
    metricReader: prometheusExporter,
    instrumentations: [
      getNodeAutoInstrumentations({
        // Customize instrumentation
        '@opentelemetry/instrumentation-http': {
          enabled: true,
        },
        '@opentelemetry/instrumentation-express': {
          enabled: true,
        },
        '@opentelemetry/instrumentation-pg': {
          enabled: true,
        },
      }),
    ],
  });

  sdk.start();

  // Graceful shutdown
  process.on('SIGTERM', () => {
    sdk
      .shutdown()
      .then(() => console.log('Telemetry terminated'))
      .catch((error) => console.log('Error terminating telemetry', error))
      .finally(() => process.exit(0));
  });

  return sdk;
}

/**
 * KPI Metrics for Healthcare Platform
 * - API Latency
 * - Database Latency
 * - Error Rates
 * - Circuit Breaker State Changes
 */
export const KPI_METRICS = {
  // API Performance
  API_LATENCY: 'mediconnect_api_latency_ms',
  API_ERROR_RATE: 'mediconnect_api_errors_total',
  API_REQUEST_TOTAL: 'mediconnect_api_requests_total',

  // Database Performance
  DB_QUERY_LATENCY: 'mediconnect_db_query_latency_ms',
  DB_CONNECTION_POOL: 'mediconnect_db_connections',
  DB_ERROR_RATE: 'mediconnect_db_errors_total',

  // Circuit Breaker
  CIRCUIT_BREAKER_STATE: 'mediconnect_circuit_breaker_state',
  CIRCUIT_BREAKER_FAILURES: 'mediconnect_circuit_breaker_failures_total',

  // Business Metrics
  APPOINTMENTS_CREATED: 'mediconnect_appointments_created_total',
  NOTES_CREATED: 'mediconnect_notes_created_total',
  PATIENT_REGISTRATIONS: 'mediconnect_patient_registrations_total',
  DOCTOR_REGISTRATIONS: 'mediconnect_doctor_registrations_total',

  // Security & Compliance
  AUTH_ATTEMPTS: 'mediconnect_auth_attempts_total',
  AUTH_FAILURES: 'mediconnect_auth_failures_total',
  AUDIT_LOGS_CREATED: 'mediconnect_audit_logs_total',
};

