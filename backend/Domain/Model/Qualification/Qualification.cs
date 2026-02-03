 using DDDSample1.Domain.Shared;
using TodoApi.Models.Shared;

namespace TodoApi.Models.Qualification
{
    public class Qualification : Entity<QualificationId>, IAggregateRoot
        {

            public QualificationDesignation QualificationDesignation { get; private set; } = default!;
            public QualificationCode QualificationCode { get; private set; } = default!;
            public QualificationDescription QualificationDescription { get; private set; } = default!;

            // EF / ORM needs a parameterless ctor
            protected Qualification()
            {
            }

            // ctor with explicit id (used in factories / tests)
            public Qualification(QualificationId id, QualificationDesignation qualificationDesignation, QualificationCode qualificationCode, QualificationDescription qualificationDescription)
            {
                Id = id ?? throw new ArgumentNullException(nameof(id));
                QualificationDesignation = qualificationDesignation ?? throw new ArgumentNullException(nameof(qualificationDesignation));
                QualificationCode = qualificationCode ?? throw new ArgumentNullException(nameof(qualificationCode));
                QualificationDescription = qualificationDescription ?? throw new ArgumentNullException(nameof(qualificationDescription));
            }

            // ctor without id (generates new id)
            public Qualification(QualificationDesignation qualificationDesignation, QualificationCode qualificationCode, QualificationDescription qualificationDescription)
            {
                Id = new QualificationId();
                QualificationDesignation = qualificationDesignation ?? throw new ArgumentNullException(nameof(qualificationDesignation));
                QualificationCode = qualificationCode ?? throw new ArgumentNullException(nameof(qualificationCode));
                QualificationDescription = qualificationDescription ?? throw new ArgumentNullException(nameof(qualificationDescription));
            }


            public void ChangeQualificationDesignation(QualificationDesignation designation)
            {
                QualificationDesignation = designation ?? throw new ArgumentNullException(nameof(designation));
            }

            public void ChangeQualificationCode(QualificationCode code)
            {
                QualificationCode = code ?? throw new ArgumentNullException(nameof(code));
            }

            public void UpdateQualificationDescription(QualificationDescription qualificationDescription){
                QualificationDescription = qualificationDescription ?? throw new ArgumentNullException(nameof(qualificationDescription));
            }
        }
}