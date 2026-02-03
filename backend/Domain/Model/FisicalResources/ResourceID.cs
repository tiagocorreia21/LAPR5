using System;
     using System.Text.Json.Serialization;
     using DDDSample1.Domain.Shared;
     
     namespace TodoApi.Models.FisicalResources
     {
         public class ResourceID : EntityId
         {
             [JsonPropertyName("value")]
             public new Guid Value { get; private set; }

             [JsonConstructor]
             public ResourceID(Guid value) : base(value.ToString())
             {
                 this.Value = value;
             }
        
             public ResourceID(string value) : base(value)
             {
                 if (string.IsNullOrEmpty(value))
                 {
                     throw new ArgumentException("ID cannot be null or empty", nameof(value));
                 }

                 this.Value = new Guid(value);
             }


             protected override object createFromString(string text)
             {
                 return new Guid(text);
             }

             public override string AsString()
             {
                 return Value.ToString();
             }
         }
     }