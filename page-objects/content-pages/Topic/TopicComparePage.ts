import { Page, expect } from '@playwright/test';
import { TestSteps } from '@poms/base-pages/TestSteps';
import { TestSetUpData, TestData } from '../../../test-data/TestDataObject';

export class TopicComparePage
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

    async verifyCompareTopic()
    {
        await this.testSteps.LogInfo('Verifying the Topic title revision diff');
        const topicTitle = this.page.getByRole('heading', { level: 2 }).filter({ hasText: 'Automated Test -' });
        await expect(topicTitle.locator('del')).toHaveText('New');
        await expect(topicTitle.locator('ins')).toHaveText('Edited');

        await this.testSteps.LogInfo('Verifying the Topic summary revision diff');
        const topicSummary = this.page.locator('main p').filter({ hasText: 'Topic summary' });
        await expect(topicSummary.locator('del')).toHaveText('a');
        await expect(topicSummary.locator('ins')).toHaveText('an edited');

        await this.testSteps.LogInfo('Verifying the Topic body revision diff');
        const topicBody = this.page.locator('main p').filter({ hasText: 'Topic additional information' });
        await expect(topicBody.locator('ins')).toHaveText('edited');
    }

    async verifyTopicChildContentNotShownOnComparePage()
    {
        await this.testSteps.LogInfo('Verifying that topic child content is not shown on the compare page');

        // Verify that no child content sections are visible on the compare page
        const childContentSections = this.page.locator('main').locator('text=/Application|Article|Subtopic|Consultation|News|Publication/');
        await expect(childContentSections).toHaveCount(0);

        await this.testSteps.LogInfo('Confirmed that no topic child content is displayed on the revision compare page');
    }
}
