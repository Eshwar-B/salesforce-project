import { reduceErrors } from 'c/ldsUtils';

describe('reduceErrors', () => {
    it('reads an Apex error', () => {
        expect(reduceErrors({ body: { message: 'No access' } })).toEqual(['No access']);
    });

    it('reads page errors and field errors of a save', () => {
        const error = {
            body: {
                message: 'An error occurred while trying to update the record.',
                output: {
                    errors: [{ message: 'Rule 1' }],
                    fieldErrors: { Name: [{ message: 'Name is required' }] }
                }
            }
        };
        expect(reduceErrors(error)).toEqual(['Rule 1', 'Name is required']);
    });

    it('removes empty values and duplicates', () => {
        expect(reduceErrors([new Error('A'), new Error('A'), undefined])).toEqual(['A']);
    });
});
