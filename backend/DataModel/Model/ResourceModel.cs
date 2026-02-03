using TodoApi.Models.FisicalResources;
namespace DataModel.Model;

public class ResourceDataModel
{
    public ResourceID Id { get; set; }
    public List<QualificationDataModel> QualificationDataModels { get; set; }
    public double ConfgTime { get; set; }
    public Enum Status { get; set; }
    public Enum Type { get; set; }
    public string OperationalCapacity { get; set; }
    public OperationalWeeklyWindowModel OperationalWeeklyWindowModel { get; set; }
    
    

    public ResourceDataModel() {}

    public ResourceDataModel(Resource resource)
    {
        Id = resource.ResourceId;
        QualificationDataModels = resource.Qualifications
            .Select(q => new QualificationDataModel(q))
            .ToList();
        ConfgTime = resource.ConfigTime.configTime;
        Status = resource.Status;
        Type = resource.Type;
        OperationalCapacity = resource.OperationalCapacity.operationalCapacity;
        OperationalWeeklyWindowModel = new OperationalWeeklyWindowModel(resource.OperationalWindow);

    }
}