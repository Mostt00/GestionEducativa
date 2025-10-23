// Este es un error personalizado que captura el contexto de un error de permiso de Firestore.
// Ayuda a proporcionar mensajes de error más detallados en el entorno de desarrollo.

export type SecurityRuleContext = {
  path: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  requestResourceData?: any;
};

export class FirestorePermissionError extends Error {
  context: SecurityRuleContext;

  constructor(context: SecurityRuleContext) {
    const message = `Firestore Error: Missing or insufficient permissions. The following request was denied by Firestore Security Rules:\n${JSON.stringify(
      {
        path: context.path,
        operation: context.operation,
        requestResourceData: context.requestResourceData ?? 'N/A',
      },
      null,
      2
    )}`;
    super(message);
    this.name = 'FirestorePermissionError';
    this.context = context;

    // Esto es para mantener el seguimiento de la pila en V8 (Node.js, Chrome)
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, FirestorePermissionError);
    }
  }
}
