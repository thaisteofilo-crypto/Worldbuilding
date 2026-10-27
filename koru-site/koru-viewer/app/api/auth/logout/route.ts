/*
 * Antigo "sair do admin" (cookie koru-admin). Com um login só (SEG-02),
 * sair do admin é sair da conta: mesmo comportamento de /api/auth/sign-out.
 * Mantido até a P8 para o botão "Sair" do admin antigo continuar funcionando.
 */
export { POST } from "../sign-out/route"
