// Fornecedor fictício "Alvenius": Origem automática quando o serviço NÃO é realizado por terceiro.
// Código segue o padrão dos fornecedores (6 dígitos) e o mesmo código fixo usado no backend (models/transfer/component.js).
export const INTERNAL_SUPPLIER = Object.freeze({
  code: "000052",
  store: "01",
  name: "Alvenius",
});

export function isInternalSupplier(supplier) {
  return supplier?.code === INTERNAL_SUPPLIER.code;
}
