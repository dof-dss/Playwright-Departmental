import { TestSteps } from '@poms/base-pages/TestSteps';
import { test } from '@fixtures/MyFixtures';
import { ModerationSideBar } from '@poms/base-pages/ModerationSideBar';

test.describe('UAL Author Tests', { tag: ['@content', '@ual', '@regression', '@author'] }, () =>
{
  // Pass the fixture for UAL Authors into the beforeEach hook
  test.beforeEach(async ({ loginHelper, testSetUpData, testData }, testInfo) =>
  {
    const testSteps = new TestSteps();
    await testSteps.LogInfo('Test starting');
    await testSteps.LogInfo(testInfo.title);

    // setting the isolated data for THIS specific test run
    testSetUpData.urlForTest.url = testSetUpData.validTestURLList.justice_url;
    testSetUpData.userForTest.username = testSetUpData.validUserList.author_username;
    testSetUpData.userForTest.password = testSetUpData.validUserList.author_password;
    testSetUpData.contentTypeforTest.contentType = testSetUpData.validContentTypeList.unlawfully;
    testSetUpData.contentTitleforTest.contentTitle = testData.Unlawfully.title;
    testSetUpData.saveAsOptionForTest.saveAsOption = testSetUpData.validSaveAsOptionList.draft;

    // automatically logins based on above test data for each test
    await loginHelper.loginWithValidUser();
  });

  test('UAL-Auth-TC01 - Create - Create UAL content as an "Author", perform mandatory field check and preview content', { tag: '@create' },
    async ({ loginHelper, ualHelper, anonymousHelper, contentModerationHelper, navigateToCreatedContentHelper }) =>
    {
      await ualHelper.createUAL({
        preview: true,
        mandatoryFieldCheck: false,
      });

      // searching as anon to ensure content is not viewable as draft
      await anonymousHelper.searchAsAnon({ edited: false });

      // log back in and naviagte to content 
      await loginHelper.loginWithValidUser();
      await navigateToCreatedContentHelper.navigateToCreatedContent({
        active: true,
        deleted: false
      });

      // moderating to needs review 
      await contentModerationHelper.authorModerateContent({
        NeedsReview: true,
      });

      // searching as anon to ensure content is not viewable as needs review 
      await anonymousHelper.searchAsAnon({ edited: false });

    });

  test('UAL-Auth-TC02 - Edit - Edit UAL as an "Author" and ensure it is not published', { tag: '@edit' },
    async ({ ualHelper, anonymousHelper }) =>
    {
      await ualHelper.createUAL({
        preview: false,
        mandatoryFieldCheck: false,
      });

      // edit application
      await ualHelper.editUAL({
        preview: true
      });

      // searching as anon to ensure edited content is not viewable as draft
      await anonymousHelper.searchAsAnon({ edited: true });

    });

  test('UAL-Auth-TC03 - Delete - Delete UAL as an "Author"', { tag: '@delete' }, async ({ ualHelper, navigateToCreatedContentHelper }) =>
  {
    await ualHelper.createUAL({
      preview: false,
      mandatoryFieldCheck: false,
    });

    // Cancel delete application
    await ualHelper.deleteUAL({
      delete: false,
      cancel: true
    });

    await navigateToCreatedContentHelper.navigateToCreatedContent({
      active: true,
      deleted: false
    });

    // delete application
    await ualHelper.deleteUAL({
      delete: true,
      cancel: false
    });

    // confirm content deleted
    await navigateToCreatedContentHelper.navigateToCreatedContent({
      active: false,
      deleted: true
    });

  });

  test('UAL-Auth-TC04 - Delete - Cannot delete UAL created by "Supervisor" as an "Author"', { tag: '@delete' }, async ({ page, testSetUpData, testData, ualHelper, navigateToCreatedContentHelper, basePage, loginHelper, contentModerationHelper, anonymousHelper }) =>
  {
    const permissionCheck = new ModerationSideBar(page, testSetUpData, testData);

    // Logging out as Before each will log in as an Author.  
    await basePage.logOut();

    // Overriding user for test data with supervisor credentials  
    testSetUpData.userForTest.username = testSetUpData.validUserList.supervisor_username;
    testSetUpData.userForTest.password = testSetUpData.validUserList.supervisor_password;
    // log back in and naviagte to content 
    await loginHelper.loginWithValidUser();

    // Creating UAL as a Supervisor
    await ualHelper.createUAL({
      preview: false,
      mandatoryFieldCheck: false,
    });

    // moderating to Published
    await contentModerationHelper.supervisorModerateContent({
      NeedsReview: false,
      Published: true,
      Archive: false
    });

    // searching as anon to ensure content is viewable when published
    await anonymousHelper.searchAsAnon({ edited: false });

    // Overriding user for test data with Author credentials  
    testSetUpData.userForTest.username = testSetUpData.validUserList.author_username;
    testSetUpData.userForTest.password = testSetUpData.validUserList.author_password;

    // log back in and naviagte to content 
    await loginHelper.loginWithValidUser();

    // Navigating to Supervisors created content 
    await navigateToCreatedContentHelper.navigateToCreatedContent({
      active: true,
      deleted: false
    });

    await permissionCheck.openModerationSideBar();
    await permissionCheck.deleteButtonNotVisible();

    // searching as anon to ensure content is viewable as Author has not been able to delete 
    await anonymousHelper.searchAsAnon({ edited: false });
  });

  test('UAL-Auth-TC05 - Compare Revision - Edit UAL content and ensure user is able to compare Revisions ', { tag: '@revision' }, async ({ ualHelper, revisionHelper, testSetUpData }) =>
  {
    // creating content
    await ualHelper.createUAL({
      preview: false,
      mandatoryFieldCheck: false,
    });

    // overriding test data so that Edit test saves as Needs Review
    testSetUpData.saveAsOptionForTest.saveAsOption = testSetUpData.validSaveAsOptionList.needsreview;

    // edit application
    await ualHelper.editUAL({
      preview: false
    });

    // comparing and verifying Revisions
    await revisionHelper.compareRevisions();
  });

  test('UAL-Auth-TC06 - Delete Revision - Edit UAL content and ensure user is able to Delete Revisions', { tag: '@revision' }, async ({ ualHelper, revisionHelper, testSetUpData }) =>
  {
    // creating content
    await ualHelper.createUAL({
      preview: false,
      mandatoryFieldCheck: false,
    });

    // overriding test data so that Edit test saves as Needs Review
    testSetUpData.saveAsOptionForTest.saveAsOption = testSetUpData.validSaveAsOptionList.needsreview;

    // edit application
    await ualHelper.editUAL({
      preview: false
    });

    // Cancel Deletion of Revision
    await revisionHelper.deleteRevisions({
      delete: false,
      cancel: true
    });

    // Comfirm Deletion of Revision
    await revisionHelper.deleteRevisions({
      delete: true,
      cancel: false
    });
  });

  test('UAL-Auth-TC07 - Revert Revision - Edit UAL content and ensure user is able to Revert Revisions', { tag: '@revision' }, async ({ ualHelper, revisionHelper, testSetUpData }) =>
  {
    // creating content
    await ualHelper.createUAL({
      preview: false,
      mandatoryFieldCheck: false,
    });

    // overriding test data so that Edit test saves as Needs Review
    testSetUpData.saveAsOptionForTest.saveAsOption = testSetUpData.validSaveAsOptionList.needsreview;

    // edit application
    await ualHelper.editUAL({
      preview: false
    });

    // Cancel Reverting of Revision and verify edited version is still visible
    await revisionHelper.revertRevisions({
      revert: false,
      cancel: true
    });

    // Comfirm reverting of Revision and verify inital version is now visible 
    await revisionHelper.revertRevisions({
      revert: true,
      cancel: false
    });
  });

  test('UAL-Auth-TC08 - Workbench -  Create UAL content as an "Author", and use Workbench to complete all moderation states available', { tag: '@workbench' }, async ({ ualHelper, contentModerationHelper, workBenchHelper, navigateToCreatedContentHelper, basePage, loginHelper, testSetUpData }) =>
  {
    // creating application as a draft and performing mandatory field check
    console.log(testSetUpData.contentTitleforTest.contentTitle + ' - creating content with this title');

    await ualHelper.createUAL({
      preview: false,
      mandatoryFieldCheck: false
    });

    await workBenchHelper.authorWorkBench({
      draft: true,
      needsReview: false,
      archived: false
    });

    // moderating to needs review 
    await contentModerationHelper.authorModerateContent({
      NeedsReview: true,
    });

    await workBenchHelper.authorWorkBench({
      draft: false,
      needsReview: true,
      archived: false
    });


    //Logging in as a supervisor to Archive Content as authors can view archive content but are unable to archive themseleves
    await basePage.logOut();

    // Overriding user for test data with supervisor credentials  
    testSetUpData.userForTest.username = testSetUpData.validUserList.supervisor_username;
    testSetUpData.userForTest.password = testSetUpData.validUserList.supervisor_password;
    // log back in and naviagte to content 
    await loginHelper.loginWithValidUser();

    // Navigating to authors created content 
    await navigateToCreatedContentHelper.navigateToCreatedContent({
      active: true,
      deleted: false
    });

    // moderating to Archived
    await contentModerationHelper.supervisorModerateContent({
      NeedsReview: false,
      Published: false,
      Archive: true
    });

    // Logging out to complete author workbench.  
    await basePage.logOut();

    // Overriding user for test data with author credentials  
    testSetUpData.userForTest.username = testSetUpData.validUserList.author_username;
    testSetUpData.userForTest.password = testSetUpData.validUserList.author_password;
    // log back in and naviagte to content 
    await loginHelper.loginWithValidUser();

    await workBenchHelper.authorWorkBench({
      draft: false,
      needsReview: false,
      archived: true
    });
  });

});

test.describe('UAL Supervisor Tests', { tag: ['@content', '@ual', '@regression', '@supervisor'] }, () =>
{
  // Pass the fixture for UAL Authors into the beforeEach hook
  test.beforeEach(async ({ loginHelper, testSetUpData, testData }, testInfo) =>
  {
    const testSteps = new TestSteps();
    await testSteps.LogInfo('Test starting');
    await testSteps.LogInfo(testInfo.title);

    // setting the isolated data for THIS specific test run
    testSetUpData.urlForTest.url = testSetUpData.validTestURLList.justice_url;
    testSetUpData.userForTest.username = testSetUpData.validUserList.supervisor_username;
    testSetUpData.userForTest.password = testSetUpData.validUserList.supervisor_password;
    testSetUpData.contentTypeforTest.contentType = testSetUpData.validContentTypeList.unlawfully;
    testSetUpData.contentTitleforTest.contentTitle = testData.Unlawfully.title;
    testSetUpData.saveAsOptionForTest.saveAsOption = testSetUpData.validSaveAsOptionList.draft;

    // automatically logins based on above test data for each test
    await loginHelper.loginWithValidUser();
  });

  test('UAL-Super-TC01 - Create - Create UAL content as an "Supervisor", perform mandatory field check and preview content', { tag: '@create' }, async ({ ualHelper, anonymousHelper, loginHelper, contentModerationHelper, navigateToCreatedContentHelper, testSetUpData }) =>
  {
    // creating application as a draft and performing mandatory field check
    console.log(testSetUpData.contentTitleforTest.contentTitle + ' - creating content with this title');

    await ualHelper.createUAL({
      preview: true,
      mandatoryFieldCheck: false,
    });

    // searching as anon to ensure content is not viewable as draft
    await anonymousHelper.searchAsAnon({ edited: false });

    // log back in and naviagte to content 
    await loginHelper.loginWithValidUser();
    await navigateToCreatedContentHelper.navigateToCreatedContent({
      active: true,
      deleted: false
    });

    // moderating to needs review 
    await contentModerationHelper.supervisorModerateContent({
      NeedsReview: true,
      Published: false,
      Archive: false
    });

    // searching as anon to ensure content is not viewable as needs review 
    await anonymousHelper.searchAsAnon({ edited: false });

    // log back in and naviagte to content 
    await loginHelper.loginWithValidUser();
    await navigateToCreatedContentHelper.navigateToCreatedContent({
      active: true,
      deleted: false
    });

    // moderating to published  
    await contentModerationHelper.supervisorModerateContent({
      NeedsReview: false,
      Published: true,
      Archive: false
    });

    // searching as anon to ensure content is viewable as it is published 
    await anonymousHelper.searchAsAnon({ edited: false });

    // log back in and naviagte to content 
    await loginHelper.loginWithValidUser();
    await navigateToCreatedContentHelper.navigateToCreatedContent({
      active: true,
      deleted: false
    });

    // moderating to archived  
    await contentModerationHelper.supervisorModerateContent({
      NeedsReview: false,
      Published: false,
      Archive: true
    });

    // searching as anon to ensure content is viewable as it is published 
    await anonymousHelper.searchAsAnon({ edited: false });

  });

  test('UAL-Super-TC02 - Edit - Edit Published UAL content and ensure edit is published as a "Supervisor" ', { tag: '@edit' }, async ({ ualHelper, anonymousHelper, contentModerationHelper }) =>
  {
    // creating content
    await ualHelper.createUAL({
      preview: false,
      mandatoryFieldCheck: false,
    });

    // moderating to published  
    await contentModerationHelper.supervisorModerateContent({
      NeedsReview: false,
      Published: true,
      Archive: false
    });

    // edit application
    await ualHelper.editUAL({
      preview: true
    });

    // moderating edited content to published
    await contentModerationHelper.supervisorModerateContent({
      NeedsReview: false,
      Published: true,
      Archive: false
    });

    // ensure edit does not publish published set to true
    await anonymousHelper.searchAsAnon({ edited: true });
  });

  test('UAL-Super-TC03 - Delete - Delete Published UAL as "Supervisor" and confirm it isnt viewable as an anon user', { tag: '@delete' }, async ({ ualHelper, anonymousHelper, loginHelper, contentModerationHelper, navigateToCreatedContentHelper }) =>
  {
    // creating content
    await ualHelper.createUAL({
      preview: false,
      mandatoryFieldCheck: false,
    });

    // moderating to published  
    await contentModerationHelper.supervisorModerateContent({
      NeedsReview: false,
      Published: true,
      Archive: false
    });

    // cancel delete application
    await ualHelper.deleteUAL({
      delete: false,
      cancel: true
    });

    // ensure cancel has not deleted content and it is viewable to anon users
    await anonymousHelper.searchAsAnon({ edited: false });

    // log back in and naviagte to content 
    await loginHelper.loginWithValidUser();
    await navigateToCreatedContentHelper.navigateToCreatedContent({
      active: true,
      deleted: false
    });

    // delete application
    await ualHelper.deleteUAL({
      delete: true,
      cancel: false
    });

    // confirm content deleted logged in on content page
    await navigateToCreatedContentHelper.navigateToCreatedContent({
      active: false,
      deleted: true
    });

    // ensure application is deleted and not viewable to anon users 
    await anonymousHelper.searchAsAnon({ edited: false });
  });

  test('UAL-Super-TC04 - Delete - Can delete UAL created by "Author" as an "Supervisor"', { tag: '@delete' }, async ({ ualHelper, navigateToCreatedContentHelper, basePage, loginHelper, contentModerationHelper, anonymousHelper, testSetUpData }) =>
  {
    // Logging out as Before each will log in as an Author.  
    await basePage.logOut();

    // Overriding user for test data with Author credentials  
    testSetUpData.userForTest.username = testSetUpData.validUserList.author_username;
    testSetUpData.userForTest.password = testSetUpData.validUserList.author_password;
    // log back in and naviagte to content 
    await loginHelper.loginWithValidUser();

    // Creating UAL as a Author
    await ualHelper.createUAL({
      preview: false,
      mandatoryFieldCheck: false,
    });

    // moderating to Published
    await contentModerationHelper.authorModerateContent({
      NeedsReview: false
    });

    // searching as anon to ensure content is not viewable when is a Needs Review state
    await anonymousHelper.searchAsAnon({ edited: false });

    // Overriding user for test data with Supervisor credentials  
    testSetUpData.userForTest.username = testSetUpData.validUserList.supervisor_username;
    testSetUpData.userForTest.password = testSetUpData.validUserList.supervisor_password;

    // log back in and naviagte to content 
    await loginHelper.loginWithValidUser();

    // Navigating to Authors created content 
    await navigateToCreatedContentHelper.navigateToCreatedContent({
      active: true,
      deleted: false
    });

    // delete authors application
    await ualHelper.deleteUAL({
      delete: true,
      cancel: false
    });

    // confirm content deleted logged in on content page
    await navigateToCreatedContentHelper.navigateToCreatedContent({
      active: false,
      deleted: true
    });
  });

  test('UAL-Super-TC05 - Compare Revision - Edit UAL content and ensure user is able to compare Revisions ', { tag: '@revision' }, async ({ ualHelper, revisionHelper, testSetUpData }) =>
  {
    // creating content
    await ualHelper.createUAL({
      preview: false,
      mandatoryFieldCheck: false,
    });

    // overriding test data so that Edit test saves as Needs Review
    testSetUpData.saveAsOptionForTest.saveAsOption = testSetUpData.validSaveAsOptionList.needsreview;

    // edit application
    await ualHelper.editUAL({
      preview: false
    });

    // comparing and verifying Revisions
    await revisionHelper.compareRevisions();

  });

  test('UAL-Super-TC06 - Delete Revision - Edit UAL content and ensure user is able to Delete Revisions', { tag: '@revision' }, async ({ ualHelper, revisionHelper, testSetUpData }) =>
  {
    // creating content
    await ualHelper.createUAL({
      preview: false,
      mandatoryFieldCheck: false,
    });

    // overriding test data so that Edit test saves as Needs Review
    testSetUpData.saveAsOptionForTest.saveAsOption = testSetUpData.validSaveAsOptionList.needsreview;

    // edit application
    await ualHelper.editUAL({
      preview: false
    });

    // Cancel Deletion of Revision
    await revisionHelper.deleteRevisions({
      delete: false,
      cancel: true
    });

    // Comfirm Deletion of Revision
    await revisionHelper.deleteRevisions({
      delete: true,
      cancel: false
    });
  });

  test('UAL-Super-TC07 - Revert Revision - Edit UAL content and ensure user is able to Revert Revisions', { tag: '@revision' }, async ({ ualHelper, revisionHelper, testSetUpData }) =>
  {
    // creating content
    await ualHelper.createUAL({
      preview: false,
      mandatoryFieldCheck: false,
    });

    // overriding test data so that Edit test saves as Needs Review
    testSetUpData.saveAsOptionForTest.saveAsOption = testSetUpData.validSaveAsOptionList.needsreview;

    // edit application
    await ualHelper.editUAL({
      preview: false
    });

    // Cancel Reverting of Revision and verify edited version is still visible
    await revisionHelper.revertRevisions({
      revert: false,
      cancel: true
    });

    // Comfirm reverting of Revision and verify inital version is now visible 
    await revisionHelper.revertRevisions({
      revert: true,
      cancel: false
    });
  });


  test('UAL-Super-TC08 - Workbench -  Create UAL content as an "Supervisor", and use Workbench to complete all moderation states', { tag: '@workbench' }, async ({ ualHelper, contentModerationHelper, workBenchHelper, testSetUpData }) =>
  {
    // creating application as a draft and performing mandatory field check
    console.log(testSetUpData.contentTitleforTest.contentTitle + ' - creating content with this title');

    await ualHelper.createUAL({
      preview: false,
      mandatoryFieldCheck: false
    });

    await workBenchHelper.supervisorWorkBench({
      draft: true,
      needsReview: false,
      archived: false
    });

    // moderating to needs review 
    await contentModerationHelper.supervisorModerateContent({
      NeedsReview: true,
      Published: false,
      Archive: false
    });

    await workBenchHelper.supervisorWorkBench({
      draft: false,
      needsReview: true,
      archived: false
    });

    // moderating to needs review 
    await contentModerationHelper.supervisorModerateContent({
      NeedsReview: false,
      Published: false,
      Archive: true
    });

    await workBenchHelper.supervisorWorkBench({
      draft: false,
      needsReview: false,
      archived: true
    });

  });

});
