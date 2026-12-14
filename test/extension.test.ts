import * as assert from 'assert';
import * as vscode from 'vscode';
import { getRepositoryCreationEndpoint, getRepositoryOwnerOptions } from '../features/commands/repos';
import { resolveIssueLabelIds } from '../features/webviewProviders';

suite('Extension Tests', () => {
    test('Extension is Present', function () {
        const extension = vscode.extensions.getExtension('TerenceCarrera.gitea');
        assert.ok(extension, 'Extension not found');
    });

    test('Key Commands are Registered Properly', async function () {
        this.timeout(5000);

        const expectedCommands = [
            'gitea.configure',
            'gitea.addProfile',
            'gitea.switchProfile',
            'gitea.removeProfile',
            'gitea.searchRepositories',
            'gitea.refreshRepositories',
            'gitea.createRepository',
            'gitea.openRepository',
            'gitea.openInBrowser',
            'gitea.searchIssues',
            'gitea.createIssue',
            'gitea.importIssues',
            'gitea.viewIssueDetails',
            'gitea.openIssueInBrowser',
            'gitea.searchPullRequests',
            'gitea.createPullRequest',
            'gitea.viewPullRequestDetails',
            'gitea.openPullRequestInBrowser',
            'gitea.switchBranch',
            'gitea.createBranchFromIssue',
            'gitea.createBranchFromPR',
            'gitea.deleteBranch',
            'gitea.restoreDeletedBranch',
            'gitea.restoreBranchFromReflog',
            'gitea.restoreBranchFromTree',
            'gitea.showDeletedBranchDetails',
            'gitea.removeFromHistory',
            'gitea.clearDeletionHistory',
            'gitea.exportDeletionHistory',
            'gitea.importDeletionHistory',
            'gitea.refreshDeletedBranches',
            'gitea.toggleNotifications',
            'gitea.notificationStatus',
            'gitea.manageStash'
        ];

        for (const cmd of expectedCommands) {
            const commands = await vscode.commands.getCommands();
            assert.ok(commands.includes(cmd), `Command ${cmd} is not registered`);
        }
    });
});

suite('Repository creation owners', () => {
    test('includes the personal account alongside organisations', () => {
        const owners = getRepositoryOwnerOptions(
            { login: 'alice' },
            [{ username: 'team', full_name: 'Team Org' }]
        );

        assert.deepStrictEqual(owners.map(({ label, detail, isOrganization }) => ({
            label,
            detail,
            isOrganization
        })), [
            { label: 'alice', detail: 'Personal account', isOrganization: false },
            { label: 'Team Org', detail: 'team', isOrganization: true }
        ]);
    });

    test('uses the authenticated-user endpoint for personal repositories and the organisation endpoint for organisations', () => {
        const [user, organization] = getRepositoryOwnerOptions(
            { login: 'alice' },
            [{ username: 'team', full_name: 'Team Org' }]
        );

        assert.strictEqual(getRepositoryCreationEndpoint(user), '/api/v1/user/repos');
        assert.strictEqual(getRepositoryCreationEndpoint(organization), '/api/v1/orgs/team/repos');
    });
});

suite('Issue label resolution', () => {
    test('converts label names to repository label IDs case-insensitively', () => {
        assert.deepStrictEqual(
            resolveIssueLabelIds(
                ['requirement', 'Bug'],
                [{ id: 12, name: 'Requirement' }, { id: 34, name: 'bug' }]
            ),
            [12, 34]
        );
    });

    test('rejects labels that do not exist in the repository', () => {
        assert.throws(
            () => resolveIssueLabelIds(['missing'], [{ id: 12, name: 'requirement' }]),
            /Label "missing" was not found in this repository/
        );
    });
});
