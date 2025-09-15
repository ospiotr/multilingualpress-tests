export async function goToMultilingualPressTab(admin: any, tab: 'modules' | 'license' | 'automatic-translation') {
  await admin.visitAdminPage(`network/admin.php?page=multilingualpress&tab=${tab}`);
}

export async function goToModules(admin: any) {
  await goToMultilingualPressTab(admin, 'modules');
}

export async function goToLicense(admin: any) {
  await goToMultilingualPressTab(admin, 'license');
}

export async function goToAutomaticTranslation(admin: any) {
  await goToMultilingualPressTab(admin, 'automatic-translation');
}

