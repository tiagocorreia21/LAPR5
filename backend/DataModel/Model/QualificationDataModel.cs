using TodoApi.Models.Qualification;

namespace DataModel.Model;

public class QualificationDataModel
{
// Construtor que converte um QualificationId (VO/DTO do domínio) para este DataModel
public QualificationDataModel(QualificationId qualificationId)
{
    // Se o argumento for nulo, sai sem modificar propriedades (mantém valores padrão)
    if (qualificationId == null) return;

    // Obtém o tipo em tempo de execução do objeto passado para usar reflexão
    var type = qualificationId.GetType();

    // Tenta encontrar uma propriedade 'Id' no VO; se não existir, tenta 'Value'
    // Isso permite compatibilidade com VOs que usam nomes diferentes para o identificador
    var idProp = type.GetProperty("Id") ?? type.GetProperty("Value");

    // Procura propriedades adicionais esperadas no VO: Code, Designation, Description
    var codeProp = type.GetProperty("Code");
    var designationProp = type.GetProperty("Designation");
    var descriptionProp = type.GetProperty("Description");

    // Se foi encontrada a propriedade de id, lê o valor e faz conversões seguras
    if (idProp != null)
    {
        // Obtém o valor da propriedade id do objeto
        var idVal = idProp.GetValue(qualificationId);

        // Se o valor já for long, atribui diretamente
        if (idVal is long l) Id = l;
        // Se for int, atribui (conversão implícita segura)
        else if (idVal is int i) Id = i;
        // Se for outro tipo, tenta converter para string e fazer parse para long
        else if (idVal != null && long.TryParse(idVal.ToString(), out var parsed)) Id = parsed;
    }

    // Para cada propriedade de texto: verifica se a propriedade existe, obtém o valor (se houver)
    // e converte para string; se for null, usa string.Empty como fallback
    if (codeProp != null)
        Code = codeProp.GetValue(qualificationId)?.ToString() ?? string.Empty;

    if (designationProp != null)
        Designation = designationProp.GetValue(qualificationId)?.ToString() ?? string.Empty;

    if (descriptionProp != null)
        Description = descriptionProp.GetValue(qualificationId)?.ToString() ?? string.Empty;
}

    public QualificationDataModel()
    {
    }

    public long Id { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Designation { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
}
