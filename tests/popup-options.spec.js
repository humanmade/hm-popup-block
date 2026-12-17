/**
 * WordPress dependencies
 */
const { test, expect } = require( '@wordpress/e2e-test-utils-playwright' );

test.describe( 'Popup Block Options', () => {
	test.beforeEach( async ( { admin, editor, page } ) => {
		await admin.createNewPost();
		await editor.setPreferences( 'core/edit-post', {
			welcomeGuide: false,
		} );
		// Close welcome guide if it appears
		const welcomeGuideVisible = await page
			.locator( '.edit-site-welcome-guide, .edit-post-welcome-guide' )
			.isVisible( { timeout: 2000 } )
			.catch( () => false );

		if ( welcomeGuideVisible ) {
			const closeButton = page.locator( 'button[aria-label="Close"]' );
			const isCloseButtonVisible = await closeButton
				.isVisible( { timeout: 1000 } )
				.catch( () => false );
			if ( isCloseButtonVisible ) {
				await closeButton.click();
				await page.waitForTimeout( 500 );
			}
		}
		await editor.insertBlock( { name: 'hm/popup' } );
	} );

	test.describe( 'Trigger options', () => {
		test( 'defaults to "click" trigger', async ( { editor } ) => {
			const blocks = await editor.getBlocks();
			expect( blocks[ 0 ].attributes.trigger ).toBe( 'click' );
		} );

		test( 'can set trigger to "On page load"', async ( {
			editor,
			page,
		} ) => {
			await editor.openDocumentSettingsSidebar();
			await page
				.getByRole( 'combobox', { name: 'Popup Trigger' } )
				.selectOption( 'load' );

			const blocks = await editor.getBlocks();
			expect( blocks[ 0 ].attributes.trigger ).toBe( 'load' );
		} );

		test( 'can set trigger to "On exit intent"', async ( {
			editor,
			page,
		} ) => {
			await editor.openDocumentSettingsSidebar();
			await page
				.getByRole( 'combobox', { name: 'Popup Trigger' } )
				.selectOption( 'exit' );

			const blocks = await editor.getBlocks();
			expect( blocks[ 0 ].attributes.trigger ).toBe( 'exit' );
		} );

		test( 'shows cookie expiration control for "load" trigger', async ( {
			editor,
			page,
		} ) => {
			await editor.openDocumentSettingsSidebar();
			await page
				.getByRole( 'combobox', { name: 'Popup Trigger' } )
				.selectOption( 'load' );

			await expect( page.getByText( 'Cookie expiration' ) ).toBeVisible();
		} );

		test( 'shows cookie expiration control for "exit" trigger', async ( {
			editor,
			page,
		} ) => {
			await editor.openDocumentSettingsSidebar();
			await page
				.getByRole( 'combobox', { name: 'Popup Trigger' } )
				.selectOption( 'exit' );

			await expect( page.getByText( 'Cookie expiration' ) ).toBeVisible();
		} );

		test( 'shows delay control for "load" trigger', async ( {
			editor,
			page,
		} ) => {
			await editor.openDocumentSettingsSidebar();
			await page
				.getByRole( 'combobox', { name: 'Popup Trigger' } )
				.selectOption( 'load' );

			await expect(
				page.getByRole( 'spinbutton', { name: 'Delay' } )
			).toBeVisible();
		} );

		test( 'hides delay control for "click" trigger', async ( {
			editor,
			page,
		} ) => {
			await editor.openDocumentSettingsSidebar();

			await expect(
				page.getByRole( 'spinbutton', { name: 'Delay' } )
			).toBeHidden();
		} );

		test( 'hides cookie expiration control for "click" trigger', async ( {
			editor,
			page,
		} ) => {
			await editor.openDocumentSettingsSidebar();
			// Ensure click is selected
			await page
				.getByRole( 'combobox', { name: 'Popup Trigger' } )
				.selectOption( 'click' );

			await expect(
				page.getByText( 'Cookie expiration' )
			).not.toBeVisible();
		} );

		test( 'can set trigger to "On hover"', async ( { editor, page } ) => {
			await editor.openDocumentSettingsSidebar();
			await page
				.getByRole( 'combobox', { name: 'Popup Trigger' } )
				.selectOption( 'hover' );

			const blocks = await editor.getBlocks();
			expect( blocks[ 0 ].attributes.trigger ).toBe( 'hover' );
		} );

		test( 'shows anchor/ID field for "hover" trigger', async ( {
			editor,
			page,
		} ) => {
			await editor.openDocumentSettingsSidebar();
			await page
				.getByRole( 'combobox', { name: 'Popup Trigger' } )
				.selectOption( 'hover' );

			await expect( page.getByText( 'Anchor / ID' ) ).toBeVisible();
		} );

		test( 'hides cookie expiration control for "hover" trigger', async ( {
			editor,
			page,
		} ) => {
			await editor.openDocumentSettingsSidebar();
			await page
				.getByRole( 'combobox', { name: 'Popup Trigger' } )
				.selectOption( 'hover' );

			await expect(
				page.getByText( 'Cookie expiration' )
			).not.toBeVisible();
		} );
	} );

	test.describe( 'Dismissible option', () => {
		test( 'defaults to dismissible', async ( { editor } ) => {
			const blocks = await editor.getBlocks();
			expect( blocks[ 0 ].attributes.dismissible ).not.toBe( false );
		} );

		test( 'can disable dismissible', async ( { editor, page } ) => {
			await editor.openDocumentSettingsSidebar();
			await page
				.getByRole( 'checkbox', { name: 'Dismissible' } )
				.uncheck();

			const blocks = await editor.getBlocks();
			expect( blocks[ 0 ].attributes.dismissible ).toBe( false );
		} );

		test( 'updates description when made undismissible', async ( {
			editor,
			page,
		} ) => {
			await editor.openDocumentSettingsSidebar();

			await expect(
				page.getByText(
					'Clicking the background or pressing escape will close the popup.'
				)
			).toBeVisible();

			await page
				.getByRole( 'checkbox', { name: 'Dismissible' } )
				.uncheck();

			await expect(
				page.getByText(
					'The popup cannot be closed by clicking the background or pressing escape.'
				)
			).toBeVisible();
		} );
	} );

	test.describe( 'Dismiss on form submit option', () => {
		test( 'defaults to false', async ( { editor } ) => {
			const blocks = await editor.getBlocks();
			expect( blocks[ 0 ].attributes.dismissOnSubmit ).not.toBe( true );
		} );

		test( 'can enable dismiss on form submit', async ( {
			editor,
			page,
		} ) => {
			await editor.openDocumentSettingsSidebar();
			await page
				.getByRole( 'checkbox', { name: 'Dismiss on form submit' } )
				.check();

			const blocks = await editor.getBlocks();
			expect( blocks[ 0 ].attributes.dismissOnSubmit ).toBe( true );
		} );
	} );

	test.describe( 'Saved block output', () => {
		test( 'outputs correct data attributes for load trigger', async ( {
			editor,
			page,
		} ) => {
			await editor.openDocumentSettingsSidebar();
			await page
				.getByRole( 'combobox', { name: 'Popup Trigger' } )
				.selectOption( 'load' );

			const postId = await editor.publishPost();
			await page.goto( `/?p=${ postId }` );

			const dialog = page.locator( '.wp-block-hm-popup' );
			await expect( dialog ).toHaveAttribute( 'data-trigger', 'load' );
		} );

		test( 'outputs data-delay for load trigger with a delay', async ( {
			editor,
			page,
		} ) => {
			await editor.openDocumentSettingsSidebar();
			await page
				.getByRole( 'combobox', { name: 'Popup Trigger' } )
				.selectOption( 'load' );
			await page.getByRole( 'spinbutton', { name: 'Delay' } ).fill( '2' );

			const postId = await editor.publishPost();
			await page.goto( `/?p=${ postId }` );

			const dialog = page.locator( '.wp-block-hm-popup' );
			await expect( dialog ).toHaveAttribute( 'data-delay', '2' );
		} );

		test( 'omits data-delay when there is no delay', async ( {
			editor,
			page,
		} ) => {
			await editor.openDocumentSettingsSidebar();
			await page
				.getByRole( 'combobox', { name: 'Popup Trigger' } )
				.selectOption( 'load' );

			const postId = await editor.publishPost();
			await page.goto( `/?p=${ postId }` );

			const dialog = page.locator( '.wp-block-hm-popup' );
			await expect( dialog ).not.toHaveAttribute( 'data-delay' );
		} );

		test( 'outputs correct data attributes for hover trigger', async ( {
			editor,
			page,
		} ) => {
			await editor.openDocumentSettingsSidebar();
			await page
				.getByRole( 'combobox', { name: 'Popup Trigger' } )
				.selectOption( 'hover' );

			const postId = await editor.publishPost();
			await page.goto( `/?p=${ postId }` );

			const dialog = page.locator( '.wp-block-hm-popup' );
			await expect( dialog ).toHaveAttribute( 'data-trigger', 'hover' );
		} );

		test( 'outputs closedby="any" for dismissible dialogs', async ( {
			editor,
			page,
		} ) => {
			const postId = await editor.publishPost();
			await page.goto( `/?p=${ postId }` );

			const dialog = page.locator( '.wp-block-hm-popup' );
			await expect( dialog ).toHaveAttribute( 'closedby', 'any' );
		} );

		test( 'outputs closedby="none" when undismissible', async ( {
			editor,
			page,
		} ) => {
			await editor.openDocumentSettingsSidebar();
			await page
				.getByRole( 'checkbox', { name: 'Dismissible' } )
				.uncheck();

			const postId = await editor.publishPost();
			await page.goto( `/?p=${ postId }` );

			const dialog = page.locator( '.wp-block-hm-popup' );
			await expect( dialog ).toHaveAttribute( 'closedby', 'none' );
		} );

		test( 'outputs data-dismiss-on-submit="true" when enabled', async ( {
			editor,
			page,
		} ) => {
			await editor.openDocumentSettingsSidebar();
			await page
				.getByRole( 'checkbox', { name: 'Dismiss on form submit' } )
				.check();

			const postId = await editor.publishPost();
			await page.goto( `/?p=${ postId }` );

			const dialog = page.locator( '.wp-block-hm-popup' );
			await expect( dialog ).toHaveAttribute(
				'data-dismiss-on-submit',
				'true'
			);
		} );
	} );

	test.describe( 'Frontend behavior', () => {
		test( 'load trigger opens popup on page load', async ( {
			editor,
			page,
		} ) => {
			await editor.openDocumentSettingsSidebar();
			await page
				.getByRole( 'combobox', { name: 'Popup Trigger' } )
				.selectOption( 'load' );

			const postId = await editor.publishPost();

			// Clear localStorage so cookie expiry doesn't block the popup.
			await page.goto( `/?p=${ postId }` );
			await page.evaluate( () => window.localStorage.clear() );
			await page.reload();

			const dialog = page.locator( '.wp-block-hm-popup' );
			await expect( dialog ).toBeVisible();
		} );

		test( 'load trigger with a delay waits before opening', async ( {
			editor,
			page,
		} ) => {
			await editor.openDocumentSettingsSidebar();
			await page
				.getByRole( 'combobox', { name: 'Popup Trigger' } )
				.selectOption( 'load' );
			await page.getByRole( 'spinbutton', { name: 'Delay' } ).fill( '2' );

			const postId = await editor.publishPost();

			await page.goto( `/?p=${ postId }` );
			await page.evaluate( () => window.localStorage.clear() );
			await page.reload();

			const dialog = page.locator( '.wp-block-hm-popup' );
			await page.waitForTimeout( 1000 );
			await expect( dialog ).toBeHidden();
			await expect( dialog ).toBeVisible( { timeout: 3000 } );
		} );

		test( 'delayed load popup does not open over another popup', async ( {
			editor,
			page,
		} ) => {
			await editor.openDocumentSettingsSidebar();
			await page
				.getByRole( 'combobox', { name: 'Popup Trigger' } )
				.selectOption( 'load' );
			await page.getByRole( 'spinbutton', { name: 'Delay' } ).fill( '2' );

			await editor.insertBlock( {
				name: 'core/buttons',
				innerBlocks: [
					{
						name: 'core/button',
						attributes: {
							text: 'Open popup',
							url: '#click-test-popup',
						},
					},
				],
			} );
			await editor.insertBlock( {
				name: 'hm/popup',
				attributes: { anchor: 'click-test-popup' },
			} );

			const postId = await editor.publishPost();

			await page.goto( `/?p=${ postId }` );
			await page.evaluate( () => window.localStorage.clear() );
			await page.reload();

			const loadPopup = page.locator(
				'.wp-block-hm-popup[data-trigger="load"]'
			);
			const clickPopup = page.locator( '#click-test-popup' );

			// Open the click popup before the delay runs out.
			await page
				.locator( '.wp-block-button a[href$="#click-test-popup"]' )
				.click();
			await expect( clickPopup ).toHaveAttribute( 'open', '' );

			// Wait past the delay: the load popup stays closed and is not
			// marked as shown, so it can open on the next visit.
			await page.waitForTimeout( 3000 );
			await expect( loadPopup ).not.toHaveAttribute( 'open' );
			const shown = await page.evaluate( () =>
				Object.keys( window.localStorage ).some( ( key ) =>
					key.startsWith( 'loadPopupShown_' )
				)
			);
			expect( shown ).toBe( false );
		} );

		test( 'delayed load popup opens over a hover popup', async ( {
			editor,
			page,
		} ) => {
			await editor.openDocumentSettingsSidebar();
			await page
				.getByRole( 'combobox', { name: 'Popup Trigger' } )
				.selectOption( 'load' );
			await page.getByRole( 'spinbutton', { name: 'Delay' } ).fill( '2' );

			await editor.insertBlock( {
				name: 'core/buttons',
				innerBlocks: [
					{
						name: 'core/button',
						attributes: {
							text: 'Hover me',
							url: '#hover-test-popup',
						},
					},
				],
			} );
			await editor.insertBlock( {
				name: 'hm/popup',
				attributes: {
					anchor: 'hover-test-popup',
					trigger: 'hover',
				},
			} );

			const postId = await editor.publishPost();

			await page.goto( `/?p=${ postId }` );
			await page.evaluate( () => window.localStorage.clear() );
			await page.reload();

			const loadPopup = page.locator(
				'.wp-block-hm-popup[data-trigger="load"]'
			);
			const hoverPopup = page.locator( '#hover-test-popup' );

			await page
				.locator( '.wp-block-button a[href$="#hover-test-popup"]' )
				.hover();
			await expect( hoverPopup ).toHaveAttribute( 'open', '' );

			// A non-modal hover popup doesn't hold back the load popup.
			await expect( loadPopup ).toHaveAttribute( 'open', '', {
				timeout: 4000,
			} );

			// Closing the hover popup keeps the scroll lock of the open modal.
			await hoverPopup.evaluate( ( dialog ) => dialog.close() );
			await expect( page.locator( 'html' ) ).toHaveClass(
				/has-modal-open/
			);
		} );

		test( 'hover trigger opens popup on mouseenter', async ( {
			editor,
			page,
		} ) => {
			// Insert a button linking to the popup anchor (same pattern as
			// anchoring.spec.js). beforeEach already inserted a click popup,
			// so we need a specific selector to avoid ambiguity.
			await editor.insertBlock( {
				name: 'core/buttons',
				innerBlocks: [
					{
						name: 'core/button',
						attributes: {
							text: 'Hover me',
							url: '#hover-test-popup',
							metadata: { popup: 'open' },
						},
					},
				],
			} );

			// Insert the popup with hover trigger.
			await editor.insertBlock( {
				name: 'hm/popup',
				attributes: {
					anchor: 'hover-test-popup',
					trigger: 'hover',
					className: 'is-style-anchored',
					anchorPosition: 'bottom',
				},
			} );

			const postId = await editor.publishPost();
			await page.goto( `/?p=${ postId }` );

			// Use the popup's specific id to avoid matching the click popup
			// inserted by beforeEach.
			const dialog = page.locator( '#hover-test-popup' );
			const triggerLink = page.locator(
				'.wp-block-button a[href$="#hover-test-popup"]'
			);

			// Dialog should not be open initially.
			await expect( dialog ).not.toHaveAttribute( 'open', '' );

			// Hover over the trigger button link.
			await triggerLink.hover();

			// Dialog should now have the open attribute set by popup.show().
			await expect( dialog ).toHaveAttribute( 'open', '' );
		} );

		test( 'undismissible popup cannot be closed via Escape', async ( {
			editor,
			page,
		} ) => {
			await editor.openDocumentSettingsSidebar();
			await page
				.getByRole( 'combobox', { name: 'Popup Trigger' } )
				.selectOption( 'load' );
			await page
				.getByRole( 'checkbox', { name: 'Dismissible' } )
				.uncheck();

			const postId = await editor.publishPost();
			await page.goto( `/?p=${ postId }` );
			await page.evaluate( () => window.localStorage.clear() );
			await page.reload();

			const dialog = page.locator( '.wp-block-hm-popup' );
			await expect( dialog ).toBeVisible();

			await page.keyboard.press( 'Escape' );

			// Dialog should remain open.
			await expect( dialog ).toBeVisible();
		} );
	} );
} );
