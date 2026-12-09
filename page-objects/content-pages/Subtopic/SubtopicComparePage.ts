import { Page, expect } from '@playwright/test';
import { TestSteps } from '@poms/base-pages/TestSteps';
import { TestSetUpData, TestData } from '../../../test-data/TestDataObject';

export class SubtopicComparePage
{
    private readonly testSteps: TestSteps;

    constructor(
        private readonly page: Page,
        private readonly testSetUpData: typeof TestSetUpData,
        private readonly testData: typeof TestData
    )
    {
        this.testSteps = new TestSteps();
    }

    async verifyCompareSubtopic()
    {
        await this.testSteps.LogInfo('Verifying the Subtopic title revision diff');
        const subtopicTitle = this.page.getByRole('heading', { level: 2 }).filter({ hasText: 'Automated Test -' });
        await expect(subtopicTitle.locator('del')).toHaveText('New');
        await expect(subtopicTitle.locator('ins')).toHaveText('Edited');

        await this.testSteps.LogInfo('Verifying the Subtopic summary revision diff');
        await expect(this.page.getByText('edited', { exact: true }).first()).toBeVisible();

        await this.testSteps.LogInfo('Verifying the Subtopic body revision diff');
        await expect(this.page.locator('main p ins')).toHaveText('edited');
    }

    async verifySubtopicChildContentNotShownOnComparePage()
    {
        await this.testSteps.LogInfo('Verifying that Subtopic child content is not shown on the compare page');

        // Subtopic itself is excluded because its own title is shown on the compare page
        const childContent = [
            this.testData.Application,
            this.testData.Article,
            this.testData.ProtectedArea,
            this.testData.SubtopicChild,
            this.testData.Consultation,
            this.testData.News,
            this.testData.Publication,
        ];

        const main = this.page.locator('main');
        for (const child of childContent)
        {
            for (const title of [child.title, child.titleEdited])
            {
                await this.testSteps.LogInfo(`Verifying child content "${title}" is not shown on the compare page`);
                await expect(main.getByText(title, { exact: true })).toHaveCount(0);
            }
        }

        await this.testSteps.LogInfo('Confirmed that no Subtopic child content is displayed on the revision compare page');
    }
}