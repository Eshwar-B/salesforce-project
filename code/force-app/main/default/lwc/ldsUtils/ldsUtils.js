/**
 * Turns the different error formats of LDS, Apex, GraphQL and JavaScript
 * into an array of unique texts.
 */
export function reduceErrors(errors) {
    const list = Array.isArray(errors) ? errors : [errors];
    const messages = list.filter(Boolean).flatMap((error) => {
        const { body } = error;

        // UI API read errors: body is an array
        if (Array.isArray(body)) {
            return body.map((item) => item.message);
        }
        if (body?.output) {
            // Record save errors: page errors and field errors
            const pageErrors = (body.output.errors ?? []).map(
                (item) => item.message
            );
            const fieldErrors = Object.values(body.output.fieldErrors ?? {})
                .flat()
                .map((item) => item.message);
            const all = [...pageErrors, ...fieldErrors];
            if (all.length > 0) {
                return all;
            }
        }
        if (body?.pageErrors || body?.fieldErrors) {
            // Apex DML errors that were not caught
            const all = [
                ...(body.pageErrors ?? []),
                ...Object.values(body.fieldErrors ?? {}).flat()
            ].map((item) => item.message);
            if (all.length > 0) {
                return all;
            }
        }
        // Apex errors, then JavaScript and GraphQL errors, then the HTTP text
        return [
            body?.message ??
                error.message ??
                error.statusText ??
                'Unknown error'
        ];
    });
    return [...new Set(messages)];
}
